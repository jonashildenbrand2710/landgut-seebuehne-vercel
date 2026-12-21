import { createClient } from "jsr:@supabase/supabase-js@2";
import { leadContactFields } from "./contact-fields.ts";

const corsHeaders = {
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type, x-hochzeitsmappe-token",
  "Access-Control-Allow-Methods": "POST, PATCH, OPTIONS",
  "Access-Control-Allow-Origin": "*",
};

const source = "hochzeitsmappe";
const defaultPage = "/hochzeitsmappe";
const activeCampaignStatuses = new Set([
  "failed",
  "not_applicable",
  "pending",
  "skipped",
  "success",
]);

type ExistingLead = {
  id: string;
  lead_number: number | null;
  activecampaign_contact_id: string | null;
  activecampaign_error: string | null;
  activecampaign_payload: Record<string, unknown> | null;
  activecampaign_status: string | null;
  activecampaign_synced_at: string | null;
  form_data: Record<string, unknown> | null;
};

type HochzeitsmappeInput = {
  activeCampaign: Record<string, unknown>;
  email: string;
  firstName: string;
  lastName: string;
  page: string;
  phone: string;
  submittedAt: string;
  tracking: Record<string, unknown>;
};

function jsonResponse(body: Record<string, unknown>, status = 200) {
  return new Response(JSON.stringify(body), {
    headers: {
      ...corsHeaders,
      "Content-Type": "application/json",
    },
    status,
  });
}

function asRecord(value: unknown): Record<string, unknown> {
  return value && typeof value === "object" && !Array.isArray(value)
    ? (value as Record<string, unknown>)
    : {};
}

function asString(value: unknown, maxLength = 1000) {
  if (typeof value !== "string") return "";

  const trimmed = value.trim();
  return trimmed.length > maxLength ? trimmed.slice(0, maxLength).trim() : trimmed;
}

function normalizeEmail(value: unknown) {
  return asString(value, 320).toLowerCase();
}

function isValidEmail(value: string) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
}

function compactRecord(record: Record<string, unknown>) {
  return Object.fromEntries(
    Object.entries(record).filter(([, value]) => {
      if (value === null || value === undefined) return false;
      if (typeof value === "string" && !value.trim()) return false;
      if (Array.isArray(value) && value.length === 0) return false;
      if (
        value &&
        typeof value === "object" &&
        !Array.isArray(value) &&
        Object.keys(value as Record<string, unknown>).length === 0
      ) {
        return false;
      }
      return true;
    }),
  );
}

function safeEqual(left: string, right: string) {
  if (left.length !== right.length) return false;

  let result = 0;
  for (let index = 0; index < left.length; index += 1) {
    result |= left.charCodeAt(index) ^ right.charCodeAt(index);
  }

  return result === 0;
}

function requireIngestionToken(req: Request) {
  const expectedToken = Deno.env.get("HOCHZEITSMAPPE_ACCESS_TOKEN")?.trim();
  if (!expectedToken) {
    return {
      error: "HOCHZEITSMAPPE_ACCESS_TOKEN fehlt in den Supabase Edge Function Secrets.",
      ok: false,
      status: 500,
    } as const;
  }

  const authorizationToken = req.headers.get("authorization")?.replace(/^Bearer\s+/i, "").trim() || "";
  const headerToken = req.headers.get("x-hochzeitsmappe-token")?.trim() || "";
  const providedToken = authorizationToken || headerToken;

  if (!providedToken || !safeEqual(providedToken, expectedToken)) {
    return { error: "Hochzeitsmappe Ingestion Token ist ungueltig.", ok: false, status: 401 } as const;
  }

  return { ok: true } as const;
}

function supabaseAdmin() {
  const url = Deno.env.get("SUPABASE_URL");
  const serviceRoleKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");

  if (!url || !serviceRoleKey) {
    throw new Error("Supabase Admin-Umgebung fehlt.");
  }

  return createClient(url, serviceRoleKey, {
    auth: {
      persistSession: false,
    },
  });
}

type SupabaseAdmin = ReturnType<typeof supabaseAdmin>;

function isoTimestamp(value: unknown) {
  const raw = asString(value);
  if (!raw) return new Date().toISOString();

  const parsed = new Date(raw);
  return Number.isNaN(parsed.getTime()) ? new Date().toISOString() : parsed.toISOString();
}

function normalizeActiveCampaignStatus(value: unknown, fallback = "pending") {
  const normalized = asString(value, 80).toLowerCase().replace(/[-\s]+/g, "_");
  const mapped =
    normalized === "ok" || normalized === "synced"
      ? "success"
      : normalized === "error"
        ? "failed"
        : normalized;

  return activeCampaignStatuses.has(mapped) ? mapped : fallback;
}

function activeCampaignInput(body: Record<string, unknown>) {
  return asRecord(body.activeCampaign || body.activecampaign || body.active_campaign);
}

function activeCampaignContactId(activeCampaign: Record<string, unknown>) {
  return (
    asString(activeCampaign.contactId, 120) ||
    asString(activeCampaign.contact_id, 120) ||
    asString(activeCampaign.id, 120)
  );
}

function activeCampaignError(activeCampaign: Record<string, unknown>, fallback = "") {
  return (
    asString(activeCampaign.error, 1500) ||
    asString(activeCampaign.message, 1500) ||
    fallback
  );
}

function fullName(input: Pick<HochzeitsmappeInput, "email" | "firstName" | "lastName">) {
  return [input.firstName, input.lastName].filter(Boolean).join(" ") ||
    input.email.split("@")[0] ||
    "Hochzeitsmappe Lead";
}

function firstNameForGreeting(input: Pick<HochzeitsmappeInput, "firstName" | "lastName">) {
  return input.firstName || input.lastName || "ihr";
}

function parseHochzeitsmappeInput(body: Record<string, unknown>) {
  const requestedSource = asString(body.source, 80) || source;
  if (requestedSource !== source) {
    return { error: "source muss hochzeitsmappe sein.", ok: false } as const;
  }

  const email = normalizeEmail(body.email);
  if (!email || !isValidEmail(email)) {
    return { error: "Eine gueltige E-Mail ist erforderlich.", ok: false } as const;
  }

  const firstName = asString(body.firstName ?? body.first_name, 120);
  const lastName = asString(body.lastName ?? body.last_name, 120);
  if (!firstName && !lastName) {
    return { error: "Vorname oder Nachname ist erforderlich.", ok: false } as const;
  }

  return {
    ok: true,
    value: {
      activeCampaign: activeCampaignInput(body),
      email,
      firstName,
      lastName,
      page: asString(body.page, 500) || defaultPage,
      phone: asString(body.phone, 80),
      submittedAt: isoTimestamp(body.submittedAt ?? body.submitted_at),
      tracking: asRecord(body.tracking),
    },
  } as const;
}

function submissionRecord(input: HochzeitsmappeInput, receivedAt: string) {
  return compactRecord({
    email: input.email,
    firstName: input.firstName,
    lastName: input.lastName,
    page: input.page,
    phone: input.phone,
    receivedAt,
    source,
    submittedAt: input.submittedAt,
  });
}

function submissionsFrom(formData: Record<string, unknown>) {
  const hochzeitsmappe = asRecord(formData.hochzeitsmappe);
  return Array.isArray(hochzeitsmappe.submissions)
    ? hochzeitsmappe.submissions.filter((item) => item && typeof item === "object")
    : [];
}

function nextFormData(
  existingFormData: Record<string, unknown>,
  input: HochzeitsmappeInput,
  activeCampaign: Record<string, unknown>,
  receivedAt: string,
) {
  const submission = submissionRecord(input, receivedAt);
  const existingHochzeitsmappe = asRecord(existingFormData.hochzeitsmappe);

  return {
    ...existingFormData,
    activeCampaign: compactRecord({
      ...asRecord(existingFormData.activeCampaign),
      ...activeCampaign,
    }),
    hochzeitsmappe: compactRecord({
      ...existingHochzeitsmappe,
      latest_submission: submission,
      submissions: [submission, ...submissionsFrom(existingFormData)].slice(0, 10),
    }),
    page: input.page,
    source,
    submittedAt: input.submittedAt,
    tracking: Object.keys(input.tracking).length ? input.tracking : existingFormData.tracking,
  };
}

function leadBriefing(input: HochzeitsmappeInput) {
  const name = fullName(input);
  const greeting = firstNameForGreeting(input);

  return {
    focus: [
      "Hochzeitsmappe Opt-in warm halten.",
      "Bei Reaktion zuerst Datum, Gaestezahl, Budget und Entscheidungsstand klaeren.",
      "Wenn Interesse konkret wird, Telefontermin oder Besichtigung vorbereiten.",
    ],
    followUpDraft:
      `Hallo ${greeting}, vielen Dank fuer euer Interesse an der Hochzeitsmappe. Wenn ihr moegt, schauen wir im naechsten Schritt gemeinsam auf Datum, Gaestezahl und den passenden Rahmen an der Seebuehne.`,
    grade: "C-Lead",
    motive: "Informationsinteresse ueber die Hochzeitsmappe; noch nicht qualifiziert.",
    nextQuestions: [
      "Plant ihr schon ein konkretes Hochzeitsdatum oder Wunschjahr?",
      "Mit wie vielen Gaesten rechnet ihr ungefaehr?",
      "Soll es bei euch um Trauung, Feier oder beides gehen?",
      "Wann waere ein kurzes Telefonat passend?",
    ],
    recommendedAction:
      "ActiveCampaign Automation senden lassen und bei Antwort oder weiterer Interaktion im CRM nachqualifizieren.",
    risks: [
      "Noch keine Angaben zu Datum, Gaestezahl, Budget oder Entscheidungsreife.",
      "Opt-in kann reine Recherche sein; vor Angebotsarbeit erst qualifizieren.",
    ],
    score: 42,
    sourceContext: {
      callHint: "Als warmen Report-Opt-in behandeln und behutsam nachqualifizieren.",
      category: "website",
      label: "Hochzeitsmappe",
      summary: `${name} hat die Hochzeitsmappe ueber ${input.page || defaultPage} angefordert.`,
    },
    status: "Hochzeitsmappe angefordert",
    summary: `${name} hat die Hochzeitsmappe angefordert. Es liegen bisher nur Kontaktdaten vor.`,
  };
}

function activeCampaignStateForInitialSave(existing: ExistingLead | null, input: HochzeitsmappeInput) {
  const hasInput = Object.keys(input.activeCampaign).length > 0;
  const status = hasInput ? normalizeActiveCampaignStatus(input.activeCampaign.status) : "pending";
  const contactId = activeCampaignContactId(input.activeCampaign) ||
    asString(existing?.activecampaign_contact_id, 120);
  const error = status === "failed"
    ? activeCampaignError(input.activeCampaign, "ActiveCampaign Sync fehlgeschlagen.")
    : "";
  const syncedAt = hasInput && status !== "pending" ? new Date().toISOString() : null;
  const payload = compactRecord({
    ...asRecord(existing?.activecampaign_payload),
    ...input.activeCampaign,
    contactId,
    error,
    status,
    syncedAt,
  });

  return {
    contactId,
    error,
    payload,
    status,
    syncedAt,
  };
}

function leadPayload(input: HochzeitsmappeInput, receivedAt: string, existing: ExistingLead | null = null) {
  const activeCampaign = activeCampaignStateForInitialSave(existing, input);
  const briefing = leadBriefing(input);
  const formData = nextFormData(
    asRecord(existing?.form_data),
    input,
    compactRecord({
      contactId: activeCampaign.contactId,
      error: activeCampaign.error,
      status: activeCampaign.status,
      syncedAt: activeCampaign.syncedAt,
    }),
    receivedAt,
  );

  return {
    activecampaign_contact_id: activeCampaign.contactId || null,
    activecampaign_error: activeCampaign.error || null,
    activecampaign_payload: activeCampaign.payload,
    activecampaign_status: activeCampaign.status,
    activecampaign_synced_at: activeCampaign.syncedAt,
    booking_status: "quiz_submitted",
    briefing,
    budget_range: null,
    calendly_prefill: null,
    ...leadContactFields(input, existing !== null),
    date_flexibility: null,
    desired_date: null,
    desired_year: null,
    email: input.email,
    form_data: formData,
    guest_range: null,
    investment_note:
      "Hochzeitsmappe Opt-in: Investitionsrahmen, Mindestumsatz und Paketlogik spaeter qualifizieren.",
    lead_grade: "C-Lead",
    lead_score: 42,
    lead_status: "Hochzeitsmappe angefordert",
    note: "Hochzeitsmappe angefordert; noch nicht qualifiziert.",
    package_fit: "Noch offen",
    preferred_call_window: "Hochzeitsmappe Opt-in",
    priorities: [],
    readiness: "Report angefordert",
    source,
    wedding_type: null,
  };
}

function isUniqueViolation(error: { code?: string; message?: string } | null | undefined) {
  return error?.code === "23505" || /duplicate key/i.test(error?.message || "");
}

async function findHochzeitsmappeLeadByEmail(supabase: SupabaseAdmin, email: string) {
  const { data, error } = await supabase
    .from("leads")
    .select(`
      id,
      lead_number,
      activecampaign_contact_id,
      activecampaign_error,
      activecampaign_payload,
      activecampaign_status,
      activecampaign_synced_at,
      form_data
    `)
    .eq("source", source)
    .ilike("email", email)
    .order("created_at", { ascending: false })
    .limit(1)
    .maybeSingle<ExistingLead>();

  if (error) throw new Error(error.message);
  return data ?? null;
}

async function noteResubmission(supabase: SupabaseAdmin, leadId: string, input: HochzeitsmappeInput) {
  await supabase.from("crm_notes").insert({
    author: "integration",
    body: "Hochzeitsmappe erneut angefordert.",
    lead_id: leadId,
    payload: {
      page: input.page,
      source,
      submitted_at: input.submittedAt,
    },
    visibility: "internal",
  });
}

async function createOrUpdateHochzeitsmappeLead(supabase: SupabaseAdmin, input: HochzeitsmappeInput) {
  const receivedAt = new Date().toISOString();
  const existing = await findHochzeitsmappeLeadByEmail(supabase, input.email);
  const payload = leadPayload(input, receivedAt, existing);

  if (existing) {
    const { data, error } = await supabase
      .from("leads")
      .update(payload)
      .eq("id", existing.id)
      .select("id, lead_number, activecampaign_contact_id, activecampaign_status")
      .single();

    if (error) throw new Error(error.message);

    await noteResubmission(supabase, existing.id, input);
    return { deduped: true, lead: data as Record<string, unknown> };
  }

  const { data, error } = await supabase
    .from("leads")
    .insert(payload)
    .select("id, lead_number, activecampaign_contact_id, activecampaign_status")
    .single();

  if (error) {
    if (isUniqueViolation(error)) {
      const duplicate = await findHochzeitsmappeLeadByEmail(supabase, input.email);
      if (duplicate) {
        const retryPayload = leadPayload(input, receivedAt, duplicate);
        const { data: updated, error: updateError } = await supabase
          .from("leads")
          .update(retryPayload)
          .eq("id", duplicate.id)
          .select("id, lead_number, activecampaign_contact_id, activecampaign_status")
          .single();

        if (updateError) throw new Error(updateError.message);
        await noteResubmission(supabase, duplicate.id, input);
        return { deduped: true, lead: updated as Record<string, unknown> };
      }
    }

    throw new Error(error.message);
  }

  return { deduped: false, lead: data as Record<string, unknown> };
}

async function findLeadForActiveCampaignUpdate(
  supabase: SupabaseAdmin,
  body: Record<string, unknown>,
) {
  const leadId = asString(body.leadId ?? body.lead_id, 80);
  const email = normalizeEmail(body.email);

  let query = supabase
    .from("leads")
    .select("id, lead_number, form_data, activecampaign_contact_id")
    .eq("source", source);

  if (leadId) {
    query = query.eq("id", leadId);
  } else if (email && isValidEmail(email)) {
    query = query.ilike("email", email).order("created_at", { ascending: false });
  } else {
    return { error: "leadId oder gueltige E-Mail ist erforderlich.", ok: false, status: 400 } as const;
  }

  const { data, error } = await query.limit(1).maybeSingle<{
    activecampaign_contact_id: string | null;
    form_data: Record<string, unknown> | null;
    id: string;
    lead_number: number | null;
  }>();

  if (error) throw new Error(error.message);
  if (!data) return { error: "Hochzeitsmappe Lead nicht gefunden.", ok: false, status: 404 } as const;

  return { lead: data, ok: true } as const;
}

async function updateActiveCampaignResult(supabase: SupabaseAdmin, body: Record<string, unknown>) {
  const target = await findLeadForActiveCampaignUpdate(supabase, body);
  if (!target.ok) return jsonResponse({ error: target.error }, target.status);

  const activeCampaign = activeCampaignInput(body);
  const status = normalizeActiveCampaignStatus(body.status ?? activeCampaign.status, "");
  if (!status) {
    return jsonResponse({ error: "ActiveCampaign status ist erforderlich." }, 400);
  }

  const now = new Date().toISOString();
  const contactId = activeCampaignContactId({
    ...activeCampaign,
    contactId: body.activecampaign_contact_id ?? body.contactId ?? body.contact_id,
  }) || target.lead.activecampaign_contact_id || "";
  const error = status === "failed"
    ? activeCampaignError(
      {
        ...activeCampaign,
        error: body.error,
        message: body.message,
      },
      "ActiveCampaign Sync fehlgeschlagen.",
    )
    : "";
  const payload = compactRecord({
    ...activeCampaign,
    contactId,
    error,
    response: body.response,
    status,
    updatedAt: now,
  });
  const formData = asRecord(target.lead.form_data);

  const updatePayload: Record<string, unknown> = {
    activecampaign_error: error || null,
    activecampaign_payload: payload,
    activecampaign_status: status,
    activecampaign_synced_at: now,
    form_data: {
      ...formData,
      activeCampaign: compactRecord({
        ...asRecord(formData.activeCampaign),
        contactId,
        error,
        status,
        syncedAt: now,
      }),
    },
  };

  if (contactId) {
    updatePayload.activecampaign_contact_id = contactId;
  }

  const { data, error: updateError } = await supabase
    .from("leads")
    .update(updatePayload)
    .eq("id", target.lead.id)
    .select("id, lead_number, activecampaign_contact_id, activecampaign_status")
    .single();

  if (updateError) throw new Error(updateError.message);

  if (status === "failed") {
    await supabase.from("crm_notes").insert({
      author: "integration",
      body: `ActiveCampaign Sync fuer Hochzeitsmappe fehlgeschlagen: ${error}`,
      lead_id: target.lead.id,
      payload: {
        source,
        status,
      },
      visibility: "internal",
    });
  }

  return jsonResponse({
    activecampaign_contact_id: data?.activecampaign_contact_id ?? null,
    activecampaign_status: data?.activecampaign_status ?? status,
    lead_id: data?.id,
    lead_number: data?.lead_number ?? null,
    updated: true,
  });
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response("ok", { headers: corsHeaders });
  }

  if (req.method !== "POST" && req.method !== "PATCH") {
    return jsonResponse({ error: "Method not allowed" }, 405);
  }

  const auth = requireIngestionToken(req);
  if (!auth.ok) {
    return jsonResponse({ error: auth.error }, auth.status);
  }

  let body: Record<string, unknown>;
  try {
    body = asRecord(await req.json());
  } catch {
    return jsonResponse({ error: "Invalid JSON payload" }, 400);
  }

  try {
    const supabase = supabaseAdmin();

    if (req.method === "PATCH") {
      return await updateActiveCampaignResult(supabase, body);
    }

    const parsed = parseHochzeitsmappeInput(body);
    if (!parsed.ok) {
      return jsonResponse({ error: parsed.error }, 400);
    }

    const result = await createOrUpdateHochzeitsmappeLead(supabase, parsed.value);
    return jsonResponse({
      activecampaign_contact_id: result.lead.activecampaign_contact_id ?? null,
      activecampaign_status: result.lead.activecampaign_status ?? "pending",
      deduped: result.deduped,
      lead_id: result.lead.id,
      lead_number: result.lead.lead_number ?? null,
      source,
    }, result.deduped ? 200 : 201);
  } catch (error) {
    return jsonResponse({
      error: error instanceof Error ? error.message : "Hochzeitsmappe Lead konnte nicht gespeichert werden.",
    }, 500);
  }
});
