# Roadmap (Reihenfolge = Priorität)

## 1. Backend (Voraussetzung für 2 bis 4)
Cloudflare Worker oder Supabase Edge Functions. Der Browser darf fremde Shop-Seiten nicht direkt lesen (CORS) und der Anthropic-API-Key darf nie ins Frontend. Endpunkte: `/import` (Link-Import), `/chat` (Assistent), `/detect` (Bilderkennung, ersetzt `claude.use("sample")`). Rate-Limit pro Nutzer, Kosten im Blick behalten.

## 2. Link-Import bei "Neues Teil"
Nutzer fügt Produktlink ein. Server lädt die Seite und liest in dieser Reihenfolge: JSON-LD `Product`, Open-Graph-Tags, dann Claude als Fallback auf dem Seitentext. Übernommen werden: Name, Marke, Farbe, Kategorie/Unterkategorie (auf `CAT` abgebildet), verfügbare Größen (Nutzer wählt seine), Preis, alle Produktfotos. Nutzer wählt das Hauptfoto, weitere werden als Galerie am Teil gespeichert. Shop-Fotos sind meist schon auf weißem Grund: `whiteBg()` lässt sie unverändert, kein Freistellen nötig. Manche Shops blocken Bots (z. B. große Modehändler): dann klare Meldung und Fallback auf Foto/Galerie. Link wird am Teil gespeichert (Kauf-Check, Preistracker).

## 3. KI-Assistent unten rechts
Schwebender Button, öffnet Chat-Panel. Kennt den Schrank (Teile, Farben, Stil-Inspos, Wetter) als Kontext. Kann: Outfit für Anlass und Wetter vorschlagen, Farbberatung, Inspo analysieren, "was passt zu diesem Teil", Teile im Netz suchen (Links), Teile zur Wunschliste hinzufügen, Ausmisten-Vorschläge. Antworten mit Teile-Karten aus dem Schrank. Läuft über `/chat`.

## 4. Konten und Sync (Supabase, Region Frankfurt) – Grundgerüst fertig (05.12.2026), siehe CLAUDE.md und SUPABASE.md
Umgesetzt: E-Mail-Code-Login, eine Tabelle `records` statt einzelner Tabellen, Bilder im Storage, Migration beim ersten Login, offline-first, Wünsche & Vorschläge in Tabelle `feedback` mit Admin-Ansicht. Offen: Apple/Google-Login, eigener E-Mail-Versand.
Ursprünglicher Plan: E-Mail-Login (Magic Link) plus Apple/Google. Tabellen: items, outfits, insp, wish, settings, alle mit Row Level Security (`user_id = auth.uid()`). Bilder in Supabase Storage statt base64 im State. Migration: lokale IndexedDB-Daten beim ersten Login hochladen. Offline-first beibehalten, Sync im Hintergrund.

## 5. Veröffentlichen für andere
Hosting (Netlify/Cloudflare Pages), eigene Domain, Impressum, Datenschutz, Cookie-Hinweis, Konto löschen und Daten exportieren (DSGVO). Shop-Fotos in einer öffentlichen App sind urheberrechtlich heikel: vor dem Start prüfen lassen (keine Rechtsberatung von Claude).

## 6. Monetarisierung
Affiliate (Awin) über Konfigliste `AFF`, Kennzeichnung "Anzeige". Später optional Premium (mehr Assistent-Nachrichten, mehr Speicher).

## 7. Weitere sinnvolle Funktionen
- Wetter nutzen: Regenwahrscheinlichkeit und Tagesverlauf für Outfit und Packliste (Open-Meteo liefert das schon).
- Barcode/Etikett scannen: Marke, Größe, Pflegehinweise aus dem Foto vom Etikett.
- Kassenbon oder Bestell-E-Mail importieren: Teile samt Preis und Kaufdatum automatisch anlegen.
- Preisalarm: Server prüft Wunschlisten-Links täglich, Push-Nachricht bei Preissenkung (Web Push).
- Outfit-Kalender und Outfit-Tagebuch mit Foto, Kosten pro Tragen aus Preis und Tragehäufigkeit.
- Packliste aus Kalender oder Reiseziel inkl. Wettervorhersage am Zielort.
- Wäsche-Erinnerung und Pflegehinweise je Material.
- Capsule-Wardrobe-Analyse: Farbübersicht, Vielseitigkeit, Lieblingsteile, Lücken (Kaufideen).
- Virtuelle Anprobe: Teile auf dem Anprobe-Foto platzieren (Bildmodell, später).
- Teilen: Outfit-Link, Wunschliste-Link für Freunde, gemeinsamer Schrank mit Partner:in.
- Wiederverkauf: fertiger Anzeigentext plus Fotos für Vinted/Kleinanzeigen, Preisvorschlag.
- Sprachsteuerung im Assistenten, Widget für den Startbildschirm (Outfit des Tages).
- Detailansicht mit Zoom-Animation, weitere Logo-Varianten.
