# Google Ads funnels — 2026-12-21

## Release scope

- All three existing Search campaigns are paused. Two were enabled and were paused in the Google Ads UI; the third was already paused. No new campaign was launched.
- `/hochzeitslocation`: dedicated, indexable Search landing page, self canonical, sitemap and llms entry, logo-only header and legal footer. Two CTAs lead to the short mappe form and embedded internal phone calendar.
- `/danke-mappe`: protected, dynamic, noindex/no-store success page. Only a verified server receipt from an ActiveCampaign-successful request can authorize the lead conversion. Direct page visits, fallback delivery, failed requests and email access links do not authorize a new conversion.
- Mappe requires first name and email only. Existing last name and phone in ActiveCampaign/Supabase are preserved when omitted. Personal online-map access and the existing AC automation are retained.
- The owner will attach the already-created PDF in ActiveCampaign. No PDF was received or uploaded, and the automation/email content was not edited.
- Phone appointments are 15 minutes; starts remain on the existing half-hour grid. Tour appointments remain 90 minutes. Frontend, server policy and confirmation duration agree; existing 30-minute appointments still display their actual duration.
- Owner-confirmed venue facts: up to 130 guests, 60 beds, additional Airbnbs/hotels/inns 3–7 km away, freely selectable catering with four house caterers available. No pricing or legal copy was changed.

## Environment pairing

Public `NEXT_PUBLIC_GOOGLE_ADS_ID`, `NEXT_PUBLIC_GOOGLE_ADS_LEAD_LABEL` and `NEXT_PUBLIC_GOOGLE_ADS_BOOKING_LABEL` are documented in `.env.example` and set locally / in Vercel production. The matching private `GOOGLE_DATA_MANAGER_*_ACTION_ID` destinations must change in the same deployment. See `docs/google-ads-server-activation.md` for the verified IDs and the outstanding live server-ingestion check.

The existing consent banner gates script loading, dataLayer conversions and server uploads. Consent Mode v2 starts denied; analytics and ad personalization stay denied. Browser/server transaction IDs deduplicate. Test requests never use real customer details.

## Verification

- `npm run lint`, `npm run typecheck`, `npm run build`.
- `npm run test:google-ads`: consent/revocation, one browser conversion plus named signal, duplicate guard, phone-only scheduling, CRM/AC errors, accepted fallback without Google conversion, no loss of existing CRM contact details, server/browser shared ID.
- `npm run test:booking-calendar`, `npm run test:booking-confirmations`: calendar conflicts, 15-minute phone policy and existing 30-minute confirmation compatibility.
- `npm run audit:seo -- --start`: canonical/meta/sitemap/robots/llms, internal links, legacy redirects and gated mappe access.
- Local production build in the in-app browser, desktop 1280 × 720 and mobile 390 × 844: CTA anchors, form and phone wizard, success page, no horizontal overflow. Isolated backend fetch mocks plus a proxy CSP blocked all third-party browser requests. The two-field form reached `/danke-mappe`; the browser emitted exactly one Google lead conversion to the new label plus `conversion_hochzeitsmappe`; reload emitted none. Mocked calendar success reached the booked state even when email delivery failed.

Temporary browser harness: `/tmp/landgut-ads-funnel-mocks.mjs` and `/tmp/landgut-ads-funnel-proxy.mjs` (not deployed). Screenshots reside outside the repository in the Codex visualization output. No live lead, email, calendar booking or synthetic Google conversion was created for testing.
