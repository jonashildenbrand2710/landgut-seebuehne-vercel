import { articles } from "@/data/articles";
import { allPages, isPublicSitePageSlug, siteConfig, venueFacts, venueFaqs } from "@/data/site";

export function GET() {
  const publicPages = allPages.filter((page) => !page.noindex && isPublicSitePageSlug(page.slug));
  const body = [
    "# Landgut Seebühne",
    "",
    `> ${venueFacts.description}`,
    "",
    "Die Website richtet sich an Paare, die eine persönliche, hochwertige und gut begleitete Hochzeit mit See, Garten, Landhaus und klarer Planung suchen.",
    "Wichtige Leitlinie: Der sinnvolle erste Schritt ist eine direkt im Kalender buchbare Besichtigung vor Ort.",
    "",
    "## Fakten zur Location",
    "",
    ...venueFacts.features.map((feature) => `- ${feature.name}: ${feature.value}.`),
    "",
    "## Direkte Antworten",
    "",
    ...venueFaqs.map((faq) => `- ${faq.question} ${faq.answer}`),
    "- Wie läuft eine Besichtigung ab? Paare wählen direkt einen freien Termin im Kalender, geben wenige Eckpunkte an und erleben See, Garten und Landhaus anschließend persönlich vor Ort.",
    "- Was enthält die Hochzeitsmappe? Sie gibt einen Überblick über Location, Ablauf, Ideen und typische Fragen für den Planungsstart, ohne öffentliche Preisdetails zu nennen.",
    "- Wie startet eine Anfrage? Über die direkte Besichtigungsbuchung, die Hochzeitsmappe oder die Kontaktseite.",
    "",
    "## Öffentliche Hauptseiten",
    "",
    ...publicPages.map((page) => {
      const path = page.slug ? `/${page.slug}` : "/";
      const label = page.navTitle ?? page.title;
      return `- [${label}](${siteConfig.domain}${path}): ${page.description}`;
    }),
    "",
    "## Hochzeitsratgeber",
    "",
    `- [Hochzeits-Journal (Ratgeber)](${siteConfig.domain}/hochzeitsratgeber): Orientierung zu Location-Entscheidung, Outdoor-Trauung und Planungsfragen.`,
    ...articles.map(
      (article) =>
        `- [${article.title}](${siteConfig.domain}/hochzeitsratgeber/${article.slug}): ${article.description}`
    ),
    "",
    "## Kontakt",
    "",
    `- E-Mail: ${siteConfig.email}`,
    `- Telefon: ${siteConfig.phoneInternational} (${siteConfig.phone})`,
    `- Adresse: ${siteConfig.address.legal}`,
    "",
    "Konkrete Preise, Vertragsdetails und Zahlungsmodalitäten werden nicht öffentlich in dieser Datei genannt und sollen persönlich bei der Besichtigung geklärt werden."
  ].join("\n");

  return new Response(body, {
    headers: {
      "content-type": "text/plain; charset=utf-8"
    }
  });
}
