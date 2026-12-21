import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import { setTimeout as delay } from "node:timers/promises";

// Prüft das ausgelieferte HTML ohne JavaScript-Ausführung. Keine Leads,
// Buchungen oder Tracking-Ereignisse werden ausgelöst.
const startServer = process.argv.includes("--start");
const port = process.env.SEO_AUDIT_PORT || "3107";
const base = new URL(process.env.SEO_AUDIT_BASE_URL || `http://127.0.0.1:${port}`);
const canonicalOrigin = new URL(process.env.NEXT_PUBLIC_SITE_URL || "https://www.landgut-seebuehne.de").origin;
const publicPaths = ["/", "/hochzeitslocation", "/location", "/trauung", "/getting-ready", "/uber-uns", "/hochzeitsmappe", "/termin-buchen", "/kontaktformular", "/impressum", "/datenschutz", "/hochzeitsratgeber"];
const privatePaths = ["/danke", "/quizz", "/chatbot", "/zimmerbuchung", "/bewerbung", "/hero-entwuerfe", "/hochzeitsmappe-entwuerfe", "/code-factory-smoke"];
const redirects = {
  "/preise": "/termin-buchen",
  "/preise-basis": "/termin-buchen",
  "/danke-preise": "/termin-buchen",
  "/besichtigung": "/termin-buchen",
  "/formular": "/termin-buchen",
  "/besichtigungstermin-buchen": "/termin-buchen",
  "/ueber-uns": "/uber-uns",
  "/ratgeber": "/hochzeitsratgeber",
  "/journal": "/hochzeitsratgeber",
  "/blog": "/hochzeitsratgeber",
  "/journal/freie-trauung-am-see": "/hochzeitsratgeber/freie-trauung-am-see",
  "/blog/freie-trauung-am-see": "/hochzeitsratgeber/freie-trauung-am-see",
  "/hochzeitslocation-mittelfranken": "/location",
  "/hochzeitsmappe-dornrose": "/hochzeitsmappe",
  "/intern/hochzeitsmappe-alt": "/hochzeitsmappe",
  "/page-j4jy8j2l17": "/",
  "/page-2i9tl81gd9": "/",
  "/page-ha0a71x0wl": "/"
};

function decode(text) {
  return text.replace(/&#(x[0-9a-f]+|\d+);/gi, (_, code) => String.fromCodePoint(code[0].toLowerCase() === "x" ? parseInt(code.slice(1), 16) : Number(code)))
    .replace(/&(amp|quot|apos|lt|gt|nbsp);/g, (_, name) => ({ amp: "&", quot: '"', apos: "'", lt: "<", gt: ">", nbsp: " " })[name]);
}

function attrs(tag) {
  return Object.fromEntries([...tag.matchAll(/([\w:-]+)\s*=\s*(?:"([^"]*)"|'([^']*)')/g)].map((match) => [match[1].toLowerCase(), decode(match[2] ?? match[3])]));
}

function tags(html, name) {
  return [...html.matchAll(new RegExp(`<${name}\\b[^>]*>`, "gi"))].map(([tag]) => attrs(tag));
}

function readable(html) {
  return decode(html.replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, "").replace(/<style\b[^>]*>[\s\S]*?<\/style>/gi, "").replace(/<[^>]+>/g, " ")).replace(/\s+/g, " ").trim();
}

async function request(path, userAgent) {
  return fetch(new URL(path, base), {
    redirect: "manual",
    signal: AbortSignal.timeout(15000),
    headers: userAgent ? { "user-agent": userAgent } : {}
  });
}

async function document(path, userAgent) {
  const response = await request(path, userAgent);
  assert.equal(response.status, 200, `${path}: HTTP ${response.status}`);
  return { response, html: await response.text() };
}

async function audit() {
  const { html: sitemap } = await document("/sitemap.xml");
  const urls = [...sitemap.matchAll(/<loc>(.*?)<\/loc>/g)].map((match) => new URL(decode(match[1])));
  const paths = urls.map((url) => url.pathname);
  assert.equal(new Set(paths).size, paths.length, "Doppelte Sitemap-URLs");
  for (const url of urls) assert.equal(url.origin, canonicalOrigin, "Falscher Sitemap-Host");
  for (const path of publicPaths) assert(paths.includes(path), `${path}: fehlt in Sitemap`);
  for (const path of [...privatePaths, ...Object.keys(redirects), "/hochzeitsmappe/online", "/danke-mappe"])
    assert(!paths.includes(path), `${path}: darf nicht in Sitemap stehen`);
  for (const entry of sitemap.matchAll(/<url>([\s\S]*?)<\/url>/g)) {
    const loc = entry[1].match(/<loc>(.*?)<\/loc>/)?.[1];
    const modified = entry[1].match(/<lastmod>(.*?)<\/lastmod>/)?.[1];
    if (!new URL(loc).pathname.startsWith("/hochzeitsratgeber/")) assert(!modified, `${loc}: unbelegtes Änderungsdatum`);
    if (modified) assert(Number.isFinite(Date.parse(modified)), `${loc}: ungültiges Änderungsdatum`);
  }

  const titles = new Set();
  const descriptions = new Set();
  const internalLinks = new Set();
  const pages = new Map();
  for (const path of paths) {
    const { html, response } = await document(path);
    pages.set(path, html);
    const meta = tags(html, "meta");
    const robots = meta.filter((tag) => /^(robots|googlebot)$/i.test(tag.name || "")).map((tag) => tag.content).join(" ");
    assert(!/noindex/i.test(`${robots} ${response.headers.get("x-robots-tag") || ""}`), `${path}: noindex`);
    const title = readable(html.match(/<title>([\s\S]*?)<\/title>/i)?.[1] || "");
    const description = meta.find((tag) => tag.name === "description")?.content;
    assert(title && !titles.has(title), `${path}: fehlender/doppelter Title`);
    assert(description && !descriptions.has(description), `${path}: fehlende/doppelte Description`);
    titles.add(title); descriptions.add(description);
    assert.equal([...html.matchAll(/<h1\b/gi)].length, 1, `${path}: genau eine H1 im HTML erwartet`);
    const canonicals = tags(html, "link").filter((tag) => tag.rel === "canonical");
    assert.equal(canonicals.length, 1, `${path}: genau ein Canonical erwartet`);
    assert.equal(new URL(canonicals[0].href).href, `${canonicalOrigin}${path}`, `${path}: falscher Canonical`);
    assert.equal(new URL(meta.find((tag) => tag.property === "og:url")?.content).href, `${canonicalOrigin}${path}`, `${path}: falsche OpenGraph-URL`);
    const visible = readable(html);
    assert(visible.length > 200, `${path}: kein ausreichender HTML-Inhalt`);
    for (const img of tags(html, "img")) assert("alt" in img, `${path}: Bild ohne Alt-Attribut`);
    const nodes = [...html.matchAll(/<script\b[^>]*type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/gi)]
      .flatMap((match) => JSON.parse(match[1])).flatMap((node) => node["@graph"] || node);
    assert(nodes.some((node) => [].concat(node["@type"]).includes("EventVenue")), `${path}: EventVenue fehlt`);
    for (const node of nodes.filter((node) => node["@type"] === "FAQPage")) {
      for (const faq of node.mainEntity) {
        assert(visible.includes(readable(faq.name)), `${path}: unsichtbare FAQ-Frage`);
        assert(visible.includes(readable(faq.acceptedAnswer.text)), `${path}: unsichtbare FAQ-Antwort`);
      }
    }
    for (const link of tags(html, "a")) {
      if (!link.href) continue;
      const url = new URL(link.href, `${canonicalOrigin}${path}`);
      if (url.origin === canonicalOrigin && !url.pathname.startsWith("/api/")) internalLinks.add(url.pathname);
    }
  }
  for (const path of publicPaths) assert(internalLinks.has(path), `${path}: keine interne HTML-Verlinkung`);
  for (const path of internalLinks) {
    if (pages.has(path)) continue;
    const response = await fetch(new URL(path, base), { signal: AbortSignal.timeout(15000) });
    assert.equal(response.status, 200, `${path}: interner Link defekt`);
  }
  console.log(`OK: ${paths.length} Sitemap-Seiten, HTML, Metadaten, JSON-LD und interne Links`);

  for (const path of privatePaths) {
    const { html, response } = await document(path);
    const robots = tags(html, "meta").find((tag) => tag.name === "robots")?.content || "";
    assert(/noindex/i.test(`${robots} ${response.headers.get("x-robots-tag") || ""}`), `${path}: noindex fehlt`);
  }
  for (const [path, target] of Object.entries(redirects)) {
    const response = await request(path);
    assert.equal(response.status, 301, `${path}: 301 erwartet`);
    assert.equal(new URL(response.headers.get("location"), base).pathname, target, `${path}: falsches Redirect-Ziel`);
  }
  assert.equal((await request("/seo-audit-nicht-vorhanden")).status, 404, "Unbekannter Pfad muss 404 liefern");
  const protectedMappe = await request("/hochzeitsmappe/online");
  assert([303, 307].includes(protectedMappe.status), "Online-Mappe muss ohne Zugang weiterleiten");
  assert.equal(new URL(protectedMappe.headers.get("location"), base).pathname, "/hochzeitsmappe");
  console.log(`OK: ${privatePaths.length} Noindex-Seiten, ${Object.keys(redirects).length} Redirects, 404 und Mappen-Zugang`);

  const { html: robots } = await document("/robots.txt");
  assert.match(robots, /User-Agent: \*/i);
  assert.match(robots, /Allow: \/\s/i);
  assert.match(robots, /Disallow: \/api\//i);
  assert(robots.includes(`Sitemap: ${canonicalOrigin}/sitemap.xml`));
  assert(!/^Disallow:\s*\/\s*$/im.test(robots), "Crawling global gesperrt");
  const { html: llms } = await document("/llms.txt");
  for (const path of ["/location", "/trauung", "/getting-ready", "/termin-buchen"])
    assert(llms.includes(`](${canonicalOrigin}${path})`), `${path}: fehlt in llms.txt`);
  for (const path of [...privatePaths, ...Object.keys(redirects), "/hochzeitsmappe/online", "/danke-mappe"])
    assert(!llms.includes(`](${canonicalOrigin}${path})`), `${path}: nichtöffentlicher Link in llms.txt`);
  assert(!/\d\s*(€|EUR)\b|\b(?:access_token|api_key|secret)\s*[:=]/i.test(llms), "Preise oder technische Zugangsdaten in llms.txt");
  const locationText = readable(pages.get("/location"));
  const locationNodes = [...pages.get("/location").matchAll(/<script\b[^>]*type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/gi)].flatMap((match) => JSON.parse(match[1]));
  const venue = locationNodes.flatMap((node) => node["@graph"] || node).find((node) => [].concat(node["@type"]).includes("EventVenue"));
  for (const feature of venue.amenityFeature || []) {
    assert(locationText.includes(feature.value), "Strukturierte Location-Fakten nicht sichtbar");
    assert(llms.includes(feature.value), "Location-Fakten fehlen in llms.txt");
  }
  for (const userAgent of ["Googlebot", "OAI-SearchBot", "Claude-SearchBot"]) {
    const { html } = await document("/location", userAgent);
    assert(readable(html).includes("Vestenbergsgreuth"), `${userAgent}: Location-Inhalt nicht erreichbar`);
    assert.equal(tags(html, "link").find((tag) => tag.rel === "canonical")?.href, `${canonicalOrigin}/location`);
  }
  console.log("OK: robots.txt, llms.txt, konsistente Fakten und HTML-Abrufe mit Suchbot-User-Agents");
}

let server;
try {
  if (startServer) {
    assert.equal(base.origin, `http://127.0.0.1:${port}`, "--start ist nur für den lokalen Audit-Server vorgesehen");
    const alreadyRunning = await fetch(base, { signal: AbortSignal.timeout(500) }).then(() => true, () => false);
    assert(!alreadyRunning, `Port ${port} ist bereits belegt; SEO_AUDIT_PORT ändern`);
    server = spawn(process.execPath, ["node_modules/next/dist/bin/next", "start", "--hostname", "127.0.0.1", "--port", port], { stdio: "inherit" });
    server.on("error", (error) => console.error(error.message));
    let ready = false;
    for (let attempt = 0; attempt < 60; attempt++) {
      if (server.exitCode !== null) throw new Error("Audit-Server konnte nicht starten");
      ready = await fetch(base, { signal: AbortSignal.timeout(1000) }).then((response) => response.ok, () => false);
      if (ready) break;
      await delay(500);
    }
    assert(ready, "Audit-Server nicht erreichbar");
  }
  await audit();
} catch (error) {
  console.error(`SEO-Audit fehlgeschlagen: ${error.message}`);
  process.exitCode = 1;
} finally {
  server?.kill("SIGTERM");
}
