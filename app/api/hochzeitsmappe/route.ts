import { sendGoogleAdsServerConversion } from "@/lib/google-ads-server";
import {
  createHochzeitsmappeLeadInSupabase,
  sanitizeError,
  updateHochzeitsmappeLeadActiveCampaignStatus,
  type UpdateHochzeitsmappeLeadActiveCampaignStatusPayload
} from "@/lib/hochzeitsmappe-crm";
import { submitHochzeitsmappeLeadToActiveCampaign } from "@/lib/hochzeitsmappe-lead";
import {
  createHochzeitsmappeAccessToken,
  createHochzeitsmappeAccessUrl,
  HOCHZEITSMAPPE_ACCESS_COOKIE,
  HOCHZEITSMAPPE_ACCESS_TTL_SECONDS
} from "@/lib/hochzeitsmappe-access";
import { normalizeMetaEventId, sendMetaCompleteRegistration } from "@/lib/meta-capi";
import { META_EVENT_NAME } from "@/lib/meta-events";
import { NextResponse } from "next/server";
import { GOOGLE_ADS_CONFIG } from "@/lib/google-ads";
import {
  createGoogleAdsLeadReceipt,
  GOOGLE_ADS_LEAD_COOKIE,
  GOOGLE_ADS_LEAD_COOKIE_PATH,
  GOOGLE_ADS_LEAD_RECEIPT_TTL,
  verifyGoogleAdsLeadReceipt
} from "@/lib/google-ads-lead-receipt";

const activeCampaignFlowDetails = {
  automation: "Hochzeitsmappe Opt-in",
  tags: ["Hochzeitsmappe"]
};
const formPath = "/hochzeitsmappe";

function clean(value: FormDataEntryValue | null) {
  return typeof value === "string" ? value.trim() : "";
}

function redirect(request: Request, path: string) {
  return Response.redirect(new URL(path, request.url), 303);
}

async function confirmedLeadRedirect(url: URL, formData: FormData, leadId: string, accessToken: string) {
  const destination = new URL("/danke-mappe", url);
  for (const name of ["meta_event", "event_id", "funnel"]) {
    const value = url.searchParams.get(name);
    if (value) destination.searchParams.set(name, value);
  }
  const response = NextResponse.redirect(destination, 303);
  response.cookies.set(HOCHZEITSMAPPE_ACCESS_COOKIE, accessToken, {
    httpOnly: true, secure: url.protocol === "https:", sameSite: "lax", path: "/",
    maxAge: HOCHZEITSMAPPE_ACCESS_TTL_SECONDS
  });
  if (GOOGLE_ADS_CONFIG?.leadLabel && clean(formData.get("googleAdsConsent")) === "granted") {
    const receipt = createGoogleAdsLeadReceipt(leadId);
    const verified = verifyGoogleAdsLeadReceipt(receipt || undefined);
    if (verified) {
      let attribution: unknown;
      try { attribution = JSON.parse(clean(formData.get("googleAdsAttribution"))); } catch { attribution = {}; }
      await sendGoogleAdsServerConversion({ kind: "lead", transactionId: verified.transactionId, consent: clean(formData.get("googleAdsConsent")), attribution });
    }
    if (receipt) response.cookies.set(GOOGLE_ADS_LEAD_COOKIE, receipt, {
      httpOnly: true,
      secure: url.protocol === "https:",
      sameSite: "lax",
      path: GOOGLE_ADS_LEAD_COOKIE_PATH,
      maxAge: GOOGLE_ADS_LEAD_RECEIPT_TTL
    });
  }
  response.headers.set("Cache-Control", "private, no-store");
  response.headers.set("Referrer-Policy", "no-referrer");
  return response;
}

function isValidEmail(email: string) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

function isValidPhone(phone: string) {
  const normalized = phone.replace(/[^\d+]/g, "");
  return /^\+?\d{6,15}$/.test(normalized);
}

async function forwardToFallbackEndpoint(payload: Record<string, string>) {
  const endpoint = process.env.CONTACT_FORM_ENDPOINT;

  if (!endpoint) {
    return false;
  }

  const headers: Record<string, string> = {
    accept: "application/json",
    "content-type": "application/json"
  };

  if (process.env.CONTACT_FORM_SECRET) {
    headers["x-contact-form-secret"] = process.env.CONTACT_FORM_SECRET;
  }

  const response = await fetch(endpoint, {
    method: "POST",
    headers,
    body: JSON.stringify(payload)
  });

  return response.ok;
}

async function updateActiveCampaignStatus(payload: UpdateHochzeitsmappeLeadActiveCampaignStatusPayload) {
  try {
    await updateHochzeitsmappeLeadActiveCampaignStatus(payload);
  } catch (error) {
    console.error("Hochzeitsmappe CRM status update failed", sanitizeError(error));
  }
}

function metaTrackingFromForm(formData: FormData) {
  return {
    marketingConsent: clean(formData.get("googleAdsConsent")),
    fbclid: clean(formData.get("fbclid")),
    fbc: clean(formData.get("fbc")),
    fbp: clean(formData.get("fbp")),
    meta_ad_id: clean(formData.get("meta_ad_id")),
    meta_adset_id: clean(formData.get("meta_adset_id")),
    meta_campaign_id: clean(formData.get("meta_campaign_id")),
    meta_placement: clean(formData.get("meta_placement")),
    pageUrl: clean(formData.get("pageUrl")),
    referrer: clean(formData.get("referrer")),
    submittedAt: clean(formData.get("submittedAt")),
    userAgent: clean(formData.get("userAgent")),
    utm_campaign: clean(formData.get("utm_campaign")),
    utm_content: clean(formData.get("utm_content")),
    utm_medium: clean(formData.get("utm_medium")),
    utm_source: clean(formData.get("utm_source")),
    utm_term: clean(formData.get("utm_term"))
  };
}

async function sendHochzeitsmappeConversion(
  request: Request,
  formData: FormData,
  payload: { email: string; phone: string },
  eventId: string
) {
  const tracking = metaTrackingFromForm(formData);

  await sendMetaCompleteRegistration({
    email: payload.email,
    eventId,
    eventSourceUrl: tracking.pageUrl || new URL(formPath, request.url).toString(),
    funnel: "hochzeitsmappe",
    phone: payload.phone,
    request,
    tracking
  });
}

export function GET(request: Request) {
  return redirect(request, `${formPath}#mappe-form`);
}

export async function POST(request: Request) {
  let formData: FormData;

  try {
    formData = await request.formData();
  } catch {
    return redirect(request, `${formPath}?status=missing#mappe-form`);
  }

  if (clean(formData.get("website"))) {
    return redirect(request, formPath);
  }

  const payload = {
    source: "hochzeitsmappe" as const,
    intent: "hochzeitsmappe" as const,
    page: formPath,
    firstName: clean(formData.get("firstName")),
    lastName: clean(formData.get("lastName")),
    email: clean(formData.get("email")).toLowerCase(),
    phone: clean(formData.get("phone")),
    submittedAt: clean(formData.get("submittedAt")) || new Date().toISOString()
  };
  const metaEventId = normalizeMetaEventId(clean(formData.get("metaEventId")), "hochzeitsmappe");

  if (!payload.firstName || !payload.email || payload.firstName.length > 100) {
    return redirect(request, `${formPath}?status=missing#mappe-form`);
  }

  if (payload.email.length > 254 || !isValidEmail(payload.email)) {
    return redirect(request, `${formPath}?status=invalid-email#mappe-form`);
  }

  if (payload.phone && !isValidPhone(payload.phone)) {
    return redirect(request, `${formPath}?status=invalid-phone#mappe-form`);
  }

  let accessToken: string;
  let emailAccessUrl: string;

  try {
    accessToken = createHochzeitsmappeAccessToken(payload.email);
    emailAccessUrl = createHochzeitsmappeAccessUrl(
      accessToken,
      process.env.NEXT_PUBLIC_SITE_URL?.trim() || new URL(request.url).origin
    );
  } catch (error) {
    console.error("Hochzeitsmappe access link create failed", sanitizeError(error));
    return redirect(request, "/kontaktformular?source=hochzeitsmappe&status=integration-error");
  }

  const immediateAccessUrl = new URL(createHochzeitsmappeAccessUrl(accessToken, request.url));
  immediateAccessUrl.searchParams.set("meta_event", META_EVENT_NAME);
  immediateAccessUrl.searchParams.set("event_id", metaEventId);
  immediateAccessUrl.searchParams.set("funnel", "hochzeitsmappe");
  const deliveryPayload = { ...payload, accessUrl: emailAccessUrl };

  let crmLead;

  try {
    crmLead = await createHochzeitsmappeLeadInSupabase(payload);
  } catch (error) {
    console.error("Hochzeitsmappe CRM lead create failed", sanitizeError(error));
    return redirect(request, "/kontaktformular?source=hochzeitsmappe&status=integration-error");
  }

  try {
    const activeCampaignResult = await submitHochzeitsmappeLeadToActiveCampaign(deliveryPayload);

    if (!activeCampaignResult) {
      const fallbackOk = await forwardToFallbackEndpoint(deliveryPayload);

      await updateActiveCampaignStatus({
        error: fallbackOk
          ? "ActiveCampaign configuration missing; fallback endpoint accepted lead"
          : "ActiveCampaign configuration missing",
        leadId: crmLead.lead_id,
        status: "failed"
      });

      if (!fallbackOk) {
        return redirect(request, "/kontaktformular?source=hochzeitsmappe&status=integration-missing");
      }

      await sendHochzeitsmappeConversion(request, formData, payload, metaEventId);

      // A fallback acceptance is not a confirmed ActiveCampaign submission.
      return NextResponse.redirect(immediateAccessUrl, 303);
    }

    await updateActiveCampaignStatus({
      activeCampaign: {
        ...activeCampaignFlowDetails,
        automationId: activeCampaignResult.automationId,
        listId: activeCampaignResult.listId
      },
      contactId: activeCampaignResult.contactId,
      leadId: crmLead.lead_id,
      status: "success"
    });
  } catch (error) {
    const message = sanitizeError(error);

    await updateActiveCampaignStatus({
      error: message,
      leadId: crmLead.lead_id,
      status: "failed"
    });

    console.error("Hochzeitsmappe lead integration failed", message);
    return redirect(request, "/kontaktformular?source=hochzeitsmappe&status=integration-error");
  }

  await sendHochzeitsmappeConversion(request, formData, payload, metaEventId);

  return confirmedLeadRedirect(immediateAccessUrl, formData, crmLead.lead_id, accessToken);
}
