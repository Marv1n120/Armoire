# armoire – digitaler Kleiderschrank (Projektkontext für Claude Code)

Besitzer: Marvin. Sprache der App und aller Antworten: Deutsch. Mobile-first, wird als PWA auf den Handy-Startbildschirm gelegt.

## Technik
- Eine Datei: `index.html` (HTML, CSS, Vanilla JS, kein Build). Zusatz: `manifest.json`, `sw.js`, `icon.svg`.
- Zustand: Objekt `S`, gespeichert in IndexedDB (db "kl", store "kv", key "state"). Bilder als base64-Data-URLs (verkleinert per Canvas `shrink`).
- UI: Event-Delegation über `data-a` / `data-v`, Handler in der Map `H`. Tabs: schrank, swipe (Outfits), me (Anprobe), insp, wish. Menü "···" für Extras und Einstellungen.
- Theme: `data-theme` + CSS-Variablen. Hell = "Atelier" (Prada-clean), Dunkel = "Gold Haze". Ein einziger Umschalter, der den aktuellen Modus zeigt, kein "Auto".
- Logo: Schriftzug "armoire" (Italiana, Chrom/gebürstetes Metall, Glanz-Animation `glint2`), klein, schriftförmig.

## Regeln von Marvin
- Keine Emojis, ausnahmslos außer der Wolke beim Wetter.
- "Lücken" heißt "Kaufideen". Keine Warn-Optik für Inspo-Abweichung: kleine Info-Pille "Passt zum Stil"; nur "verkaufen?" ist rot.
- Kein Wochenplaner, keine Kosten-pro-Tag, keine Saison-Logik bei Trikots (Verein reicht).
- Fotos, die schon auf komplett weißem Hintergrund sind, unverändert lassen.
- Design wird am Ende nochmal komplett überarbeitet, Marvin sagt wie.

## Funktionen (fertig)
Schrank per Foto/Galerie, Kategorien mit Unterkategorien (T-Shirts inkl. Sporttrikot Sportart, Verein; Hoodies, Hosen, Jacken, Schuhe, Accessoires), Filter (Farbe, Größe, Marke, Suche), Größe als Badge, Wäsche-Schalter (ausgegraut), Ungetragen-Tage, Freistellen (`segment`, `cutout`, `whiteBg`, Hintergrund Freisteller/Weiß/Original), Foto drehen und zuschneiden, Outfit des Tages nach Wetter (`wf`, `heute`, `gen`, `pair`), Swipe wie Tinder (rechts speichern, links nie wieder), 1 bis 5 Sterne (`ib`, `rb`), selbst bauen, Anprobe mit eigenem Foto, Inspirationen (Pinterest-Screenshots, Erkennung, Nachbauen mit eigenen Teilen `match`, Shop-/Ähnliche-Suche-Links, Wunschliste), rotes "verkaufen?", Wunschliste im GoWish-Stil (Ordner, Links, Abhaken, Preistracker, Teilen), Extras: Kaufideen, Kauf-Check, Ausmisten, Packliste, Verkaufstext, Backup. Einstellungen: Ort, Temperaturgrenzen, Live-Wetter, Standardgrößen, Anlässe.

## Live-Wetter (neu, hier gebaut)
Open-Meteo, ohne API-Key: Geocoding (`wfetch`), Forecast (`wapply`), Standort (`wgeo`, Button "Mein Standort"). WMO-Code → sonnig / bewölkt / regen / schnee in `WMO`. Manuelle Eingabe bleibt Fallback. In der Claude-Sandbox war das Netz gesperrt: im Browser testen!

## Bekannte Lücken
- `claude.use("sample")` (Bilderkennung `det0`, `find`, Teil-Erkennung beim Upload) existiert nur auf claude.ai. Hier liefert die Shim `null` und die App fragt dann nach manueller Eingabe. Ersatz: kleines Backend mit Anthropic-API (Key nie im Frontend).
- Freistellung wurde nur mit synthetischen Bildern getestet (IoU 0.97 bis 0.999), echte Fotos sind offen.
- Kein Konto, keine Synchronisation zwischen Geräten.
Siehe ROADMAP.md.

## Nächste Aufträge von Marvin (Stand 05.12.2026)
Details in ROADMAP.md Punkt 1 bis 4: Link-Import mit allen Produktfotos statt eigener Fotos, KI-Assistent unten rechts, Konten mit Geräte-Sync für mehrere Nutzer, bessere Erkennung über Internetfotos. Marvin will sich nicht mehr selbst fotografieren müssen.

## Update 05.12.2026 (zweiter Stand)
- Vinted verkaufen: an jedem Teil "verkaufen" (`sell`, `sellView`, `slg`). Zustand wählen, Titel und Beschreibung werden erzeugt und sind editierbar, Kopier-Knöpfe (`cp`), "Foto speichern" (weißer Grund, JPEG, `jpgOf`), Link `https://www.vinted.de/items/new` (öffnet die App, wenn das Handy Vinted-Links der App zuordnet), "Als verkauft entfernen".
- Packliste neu (`tripView`, `tgen`, `tdecide`, Zustand `S.trip`): Reiseziel, Von/Bis, Aktivitäten (Chips `ACTS` plus Stichwörter aus "Besonderes" `KW`), Wetter vom Reiseziel über Open-Meteo (`tripWx`, bis 15 Tage voraus, sonst manuelle Wetterwahl), dann Outfits per Swipe (rechts = Koffer, links = raus, Ziel = Anzahl Tage, max. 10), daraus die abhakbare Packliste samt Outfits, Teilen. Aktivität → Filter in `ACT` (Anlass-Tags `occ`, Hosen/Schuhe/Jacken-Regeln). Der alte `pack()` ist ungenutzt und kann gelöscht werden.
- Noch offen: Besonderes mit KI statt Stichwörtern deuten (Assistent-Backend), Packliste um Unterwäsche/Socken/Kulturbeutel ergänzbar machen.

## QA-Stand 05.12.2026
Getestet mit Playwright (Chromium, 390x800, Netz gestellt): alle Tabs und Unteransichten, 301 Bedienelemente einzeln angeklickt ohne JS-Fehler, Upload (Boden, weißer Grund, PNG), Drehen/Zurücksetzen, Hintergrundmodi, Speichern/Bearbeiten, Filter, Swipe per Knopf und Ziehen, Wunschliste, Inspos, Anprobe, Backup-Roundtrip, Einstellungen, Theme, Wetter (Live, Standort, manuell), Verkaufen, Reise-Packliste inkl. manueller Wetterwahl. Testskripte nicht im Projekt.
Behobene Fehler: Textfeld Marke/Ort löste beim Verlassen ein Re-Render aus und der nächste Tipp ging verloren (Größe/Chip wurde nicht gesetzt). Regenjacke wurde bei Regen ignoriert. "Mein Standort" zeigte alten Ortsnamen. Wetter-Panel blieb nach "Live abrufen" offen. Toggle-Zeilen brachen um.
Toter Code, kann gelöscht werden: alter `pack()` samt `pk*`-Handlern, alte Wunschansicht in `render()` (ersetzt durch `wishView`), Handler `sz`, `cutoutOld`.
Nicht testbar ohne echtes Gerät/Netz: echte Fotos fürs Freistellen, echtes Open-Meteo, iOS-Teilen-Dialog, Vinted-App-Link, Homescreen-Installation.
