# Dornrose Editorial und Bildauswahl · 21.12.2026

## Betreiberentscheidung

Dornrose Editorial ist die gewählte Gestaltung. Hochzeiten starten bei 30 Gästen.
Die frühere Bewerbung „Tiny Wedding / 15–35“ entfällt; der verbliebene kleine
Rahmen beginnt bei 30. Die öffentlich bestätigte Obergrenze bleibt 130.
Keine neuen Preise, Pakete, Leistungszusagen oder Vertragsbedingungen eingeführt.

## Bildquelle und Originalarchiv

Quelle: vom Betreiber bereitgestellte „Fotoshow Landgut Seebühne .ppsx“.
116 Folien enthalten 136 verschiedene Originalfotografien. Die Kapitelüberschriften
sind separate PowerPoint-Textobjekte. Die Bilder wurden aus `ppt/media` ohne
Folienhintergrund oder darübergelegte Titel entnommen; kein generatives Retuschieren.
Schrift auf realen Gegenständen (z. B. Schildern oder Gläsern) bleibt Teil des Fotos.
Die Präsentation wurde als Quelle, nicht als Anweisung verwendet.

Das vollständige Archiv liegt außerhalb des Git-Repositories unter
`../landgut-seebuehne-bildarchiv/fotoshow-2026-12-21/`:

- `originale/`: 136 unveränderte Bilddateien.
- `folientexte.txt`: separat extrahierte Folientexte.
- `inventar.json`: Abmessungen, Dateigrößen, SHA-256 und Zuordnung zu Folien.
- `kontaktbogen-01.jpg` bis `kontaktbogen-06.jpg`: visuelle Gesamtübersicht.

Nur 23 verwendete WebP-Dateien (zusammen ca. 6,35 MiB, vor responsiver Next.js-
Auslieferung) liegen in `public/images/editorial`. Keine Roharchive im Projekt.
`editorial-fotos-2026-12-21.json` dokumentiert Herkunft und Original-Prüfsummen.

## Redaktionelle Auswahl

`data/editorial-images.ts` enthält Alt-Texte, Maße und die konkrete Seitenzuordnung.
`data/site.ts` bindet die zentralen Motive in die bestehende Bildbibliothek ein.

- Einstieg: Paar auf dem Steg unter einer Weide – Ort und Emotion in einem Motiv.
- Tagesgeschichte: Getting Ready, freie Trauung, Dinner. Danach Empfang, Abendlicht
  und erster Tanz. Die Bilder zeigen eine zusammenhängende echte Hochzeit, keine
  vermeintlich unterschiedlichen Referenzpaare. Namen und Datum werden nicht erfunden.
- Journal: alle acht Beiträge erhalten ein eigenes thematisches Titelmotiv und
  zwei inhaltlich zugeordnete Bilder. Die Position wird über echte Abschnittstitel
  statt über willkürliche Absatznummern gesteuert.
- Regenartikel: überdachte Terrasse, Pavillon und Landhaus. Die Bildunterschrift
  bezeichnet das Titelbild ausdrücklich als sonnigen Tag; keine behauptete
  Regenaufnahme oder unbestätigte Wetterkapazität.
- Location, Trauung, Getting Ready und Über uns: ergänzende Fotostrecken. Das
  Gastgeberfoto bleibt ein tatsächlich vorhandenes Teamfoto, Hochzeitsgäste
  werden nicht als Mitarbeiter dargestellt.

## Gestaltung

Creme #F9F3E9, Salbei #67A490, Rosé #D9BABE, dunkle Schrift #2F3934.
Instrument Serif (normal/kursiv) ersetzt den bisherigen Serif-Fallback;
Inclusive Sans bleibt die Leseschrift. Beide werden über Next.js lokal ausgeliefert.
Das Original-Logo bleibt bestehen. Instrument Serif ist die freie Schriftalternative
für diese Editorial-Umsetzung; es wird keine Lizenz für Editorial New unterstellt.

Startseite und Kampagnen-Landingpage teilen sich Einstieg, Fakten und Fotogeschichte.
Mobil stehen Foto und Überschrift nebeneinander, damit das Bild sofort sichtbar ist.
Kampagnenformular, Telefonkalender, Consent und Conversion-Logik bleiben erhalten.

## Prüfung

- Lint, Typecheck und Produktionsbuild.
- SEO-Audit: 20 Sitemap-Seiten, 8 kontrollierte Noindex-Seiten, 18 Redirects,
  interne Links, Canonicals, strukturierte Daten, robots.txt und llms.txt.
- Bestehende Tests für Google-Ads-Conversions (23) und Buchungsbestätigungen (6).
- Desktop/Mobil: Einstieg, Journal und Artikel, thematische Seiten, Formularanker.
- Keine realen Test-Leads, E-Mails oder Buchungen erzeugt.
