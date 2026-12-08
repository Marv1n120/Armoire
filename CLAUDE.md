# armoire – digitaler Kleiderschrank (Projektkontext für Claude Code)

Besitzer: Marvin. Sprache der App und aller Antworten: Deutsch. Mobile-first, wird als PWA auf den Handy-Startbildschirm gelegt.

## Technik
- Eine Datei: `index.html` (HTML, CSS, Vanilla JS, kein Build). Zusatz: `manifest.json`, `sw.js`, `icon.svg`, `config.js` (Supabase-Zugang), `vendor/supabase.js` (supabase-js 2.120.0 UMD, lokal statt CDN, damit offline gecacht), `supabase/*.sql`.
- Zustand: Objekt `S`, gespeichert in IndexedDB (db "kl", store "kv", key "state"). Bilder als base64-Data-URLs (verkleinert per Canvas `shrink`).
- UI: Event-Delegation über `data-a` / `data-v`, Handler in der Map `H`. Tabs: schrank, swipe (Outfits), me (Anprobe), insp, wish. Menü "···" für Extras und Einstellungen.
- Theme: `data-theme` + CSS-Variablen. Hell = "Atelier" (Prada-clean), Dunkel = "Gold Haze". Ein einziger Umschalter, der den aktuellen Modus zeigt, kein "Auto".
- Logo: Schriftzug "armoire" (Italiana, Chrom/gebürstetes Metall, Glanz-Animation `glint2`), klein, schriftförmig.

## Regeln von Marvin
- Keine Emojis, ausnahmslos außer der Wolke beim Wetter.
- "Lücken" heißt "Kaufideen". Keine Warn-Optik für Inspo-Abweichung: kleine Info-Pille "Passt zum Stil"; nur "verkaufen?" ist rot. "verkaufen?" erscheint nur, wenn ein Teil länger nicht getragen wurde als eingestellt (nicht wegen Stil).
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
Siehe ROADMAP.md.

## Nächste Aufträge von Marvin (Stand 05.12.2026)
Details in ROADMAP.md Punkt 1 bis 4: Link-Import mit allen Produktfotos statt eigener Fotos, KI-Assistent unten rechts, Konten mit Geräte-Sync für mehrere Nutzer, bessere Erkennung über Internetfotos. Marvin will sich nicht mehr selbst fotografieren müssen.

## Update 05.12.2026 (zweiter Stand)
- Vinted verkaufen: an jedem Teil "verkaufen" (`sell`, `sellView`, `slg`). Zustand wählen, Titel und Beschreibung werden erzeugt und sind editierbar, Kopier-Knöpfe (`cp`), "Foto speichern" (weißer Grund, JPEG, `jpgOf`), Link `https://www.vinted.de/items/new` (öffnet die App, wenn das Handy Vinted-Links der App zuordnet), "Als verkauft entfernen".
- Packliste neu (`tripView`, `tgen`, `tdecide`, Zustand `S.trip`): Reiseziel, Von/Bis, Aktivitäten (Chips `ACTS` plus Stichwörter aus "Besonderes" `KW`), Wetter vom Reiseziel über Open-Meteo (`tripWx`, bis 15 Tage voraus, sonst manuelle Wetterwahl), dann Outfits per Swipe (rechts = Koffer, links = raus, Ziel = Anzahl Tage, max. 10), daraus die abhakbare Packliste samt Outfits, Teilen. Aktivität → Filter in `ACT` (Anlass-Tags `occ`, Hosen/Schuhe/Jacken-Regeln). Der alte `pack()` ist ungenutzt und kann gelöscht werden.
- Noch offen: Besonderes mit KI statt Stichwörtern deuten (Assistent-Backend, KI ist aus).

## QA-Stand 05.12.2026
Getestet mit Playwright (Chromium, 390x800, Netz gestellt): alle Tabs und Unteransichten, 301 Bedienelemente einzeln angeklickt ohne JS-Fehler, Upload (Boden, weißer Grund, PNG), Drehen/Zurücksetzen, Hintergrundmodi, Speichern/Bearbeiten, Filter, Swipe per Knopf und Ziehen, Wunschliste, Inspos, Anprobe, Backup-Roundtrip, Einstellungen, Theme, Wetter (Live, Standort, manuell), Verkaufen, Reise-Packliste inkl. manueller Wetterwahl. Testskripte nicht im Projekt.
Behobene Fehler: Textfeld Marke/Ort löste beim Verlassen ein Re-Render aus und der nächste Tipp ging verloren (Größe/Chip wurde nicht gesetzt). Regenjacke wurde bei Regen ignoriert. "Mein Standort" zeigte alten Ortsnamen. Wetter-Panel blieb nach "Live abrufen" offen. Toggle-Zeilen brachen um.
Toter Code (alter `pack()`, `pk*`-Handler, alte Wunschansicht, Handler `sz`, `cutoutOld`, `brandRow`) wurde am 07.12.2026 gelöscht.
Nicht testbar ohne echtes Gerät/Netz: echte Fotos fürs Freistellen, echtes Open-Meteo, iOS-Teilen-Dialog, Vinted-App-Link, Homescreen-Installation.

## Konten und Sync (Supabase, gebaut 05.12.2026)
Anleitung für Marvin: SUPABASE.md. Marvin arbeitet nur am iPad: jeden Schritt, den er selbst machen muss, einzeln und einfach erklären.
- Login per E-Mail und Passwort (`signUp` mit Bestätigungs-Mail, `signInWithPassword`, `resetPasswordForEmail` → Event `PASSWORD_RECOVERY` → `CL.step="newpw"` → `updateUser`). Erst war E-Mail-Code (OTP) gebaut, aber Supabase erlaubt das Ändern der Mail-Vorlagen (für `{{ .Token }}`) nur mit eigenem SMTP, und Magic Links öffnen auf iOS Safari statt der Homescreen-PWA. Mit eigenem SMTP wäre Code-Login wieder möglich. Site URL in Supabase: https://marv1n120.github.io/Armoire/ (GitHub Pages).
- Offline-first: IndexedDB bleibt die Hauptquelle, Bilder lokal weiter als base64. `save()` ruft `cloudDirty()` (1,5 s entprellt) → `markDirty()` → `sync()`.
- Cloud: Tabelle `records` (user_id, kind, id, data jsonb, deleted, updated_at), ein Eintrag pro Teil (`items/<id>`), Inspo (`insp/<id>`, ids werden ergänzt), Wunsch (`wish/<id>`) und pro übrigem Schlüssel von `S` (`k/<name>`). Nicht synchron: `LOCAL_ONLY` (user, sel, fbd, fb).
- Bilder: alle `data:image/…`-Strings werden beim Hochladen in Storage-Bucket `bilder` unter `<uid>/<sha256>.<ext>` gelegt und in der DB durch `sbimg:<pfad>` ersetzt; beim Holen wieder in data-URLs gewandelt.
- Abgleich: erst holen (`updated_at > cur`, 60 s Überlappung), dann senden. Änderungserkennung per Hash (`hsh`, `stab` für jsonb-Schlüsselreihenfolge), Zustand in IndexedDB-Key `sync` (`CL.M`: uid, cur, h, rh, mt, up). Konflikt: spätere Änderung gewinnt (`mt` lokal vs. `updated_at`), beim ersten Abgleich eines Geräts gewinnt die Cloud.
- Kontowechsel auf einem Gerät: Rückfrage, dann werden lokale Daten des alten Kontos ersetzt. Abmelden lässt Daten lokal.
- Wünsche & Vorschläge: lokal in `S.fb` vorgemerkt, gesendet per RPC `send_feedback` (dedupliziert über client_id, Server setzt user_id/E-Mail, max. 30/Std. pro Konto). Ohne `config.js` alter Weg (GitHub-Issue/Mail).
- Admin: Tabelle `admins`, Funktion `is_admin()`. Ansicht `tab="adm"` (`admView`), Knopf "Wünsche ansehen" in den Einstellungen. Admin eintragen mit `supabase/admin.sql`.
- Live seit 07.12.2026 (Projekt oguqbnggfoddmdeeyiym, Frankfurt): Anmelden, Sync iPad/iPhone und Admin laufen. Wichtig: Neue Supabase-Projekte geben Tabellen nicht automatisch für die Data API frei, daher explizite GRANTs am Ende von setup.sql (ohne sie: "Abgleich fehlgeschlagen").
- Getestet: SQL gegen Postgres 16 mit nachgebautem auth/storage (RLS, Admin, Duplikate, anonym). App mit Playwright und Supabase-Attrappe: zwei Geräte, Bilder, Ändern/Löschen, offline weiterarbeiten, Konflikt, Feedback offline/anonym, Admin, Kontowechsel, Offline-Neustart mit Service Worker. Gegen echtes Supabase noch nicht getestet (kein Netz in der Sandbox).
- E-Mail-Versand: eigenes SMTP über ein Gmail-Konto nur für die App (App-Passwort, smtp.gmail.com:465), eingerichtet und getestet am 07.12.2026 (Passwort-vergessen-Mail kam an). Yahoo bot kein App-Passwort an. Mail-Vorlagen sind noch Supabase-Standard (englisch).
- Offen: Mail-Vorlagen auf Deutsch; Apple/Google-Login. Hosting: GitHub Pages aus main.
- GitHub-Push aus Claude-Sitzungen scheiterte (403, Claude-App ohne Zugriff aufs Repo). Marvin lädt Dateien selbst per "Add files via upload" hoch; Unterordner vorher per "Create new file" mit `ordner/platzhalter.txt` anlegen.

## Update 07.12.2026
- Wetter per Standort automatisch: `cfg().geo` (Standard an, Schalter in Einstellungen > Wetter, Handler `geod`). `wauto()` beim Start und bei Rückkehr in die App (älter als 30 Min.): `wgeo(1)` → Koordinaten (3 Nachkommastellen) → Ortsname über BigDataCloud `reverse-geocode-client` (`wplace`, ohne Key) → `wapply`. Ohne Freigabe leiser Rückfall auf den eingetragenen Ort (`wfetch`). `S.w` ist jetzt gerätelokal (`LOCAL_ONLY`, `isLocal`), damit Handy und iPad nicht gegenseitig ihren Standort überschreiben.
- Teile verschieben: Link "verschieben" an jedem Teil und Knopf "Teile verschieben" im Schrank (`mv`, `mvBar`, `mvCard`, Handler `mvs`, `mvt`, `mvto`, `mvgo`, `mvx`). Mehrfachauswahl, Ziel Kategorie/Unterkategorie, alles andere bleibt; Größe bleibt, wenn sie zur neuen Kategorie passt, sonst Standardgröße. Beim Bearbeiten bleibt die Größe beim Kategoriewechsel jetzt ebenfalls erhalten, wenn sie passt.

## Link-Import (gebaut 07.12.2026)
- Neues Teil → "Link aus dem Shop" (`flnk`, `impView`, `imp`): Link einfügen (auch mit Text drumherum), Server-Funktion liest das Produkt, Auswahl des Hauptfotos (`impsel`), "Weiter" (`impok`) füllt das normale Formular vor (Name, Marke, Kategorie über `IMPC`, Farbe über `IMPF`/`autoDet`, Preis, Link, bis 4 weitere Fotos in `gal`). Fotos auf weißem Grund bleiben unverändert (cut 2), sonst Freistellen. Im Formular "Weitere Fotos" (`galStrip`, `galm` = als Hauptfoto, `galdel` = entfernen) und "Zum Shop". Bei der Import-Auswahl Fotos mit × entfernen (`impdel`); bis 8 weitere Fotos.
- Neue Felder am Teil: `link`, `price`, `gal` (Liste von data-URLs, synchronisiert wie `img`).
- Server: Supabase Edge Function `supabase/functions/import/index.ts` (Deno, Name `import`, Verify JWT an, nur angemeldete Nutzer). Liest JSON-LD Product, OG-Tags, Shopify `/products/<handle>.js`; Bild-Proxy (`{img,ref}`), weil Shops kein CORS erlauben. SSRF-Schutz (keine lokalen/privaten Adressen, nur Port 80/443, Weiterleitungen geprüft). Fehlercodes: blocked (Shop sperrt Abrufe, z. B. Zalando), notfound, unreachable, nodata, bad_url; App zeigt dazu deutsche Hinweise (`IMPERR`), ohne deployte Funktion "noch nicht eingerichtet".
- Getestet lokal mit Deno und nachgebauten Shopseiten (JSON-LD, OG, Shopify, Sperrseite, 404) plus Playwright; gegen echte Shops noch offen.

## Filter im Schrank (07.12.2026)
Teil antippen (Foto oder Name) öffnet Bearbeiten. Farbe, Größe, Marke als drei Aufklapp-Felder in einer Zeile (`filterBar`, offenes Feld in `fop`, Handler `fop`). Liste öffnet darunter (`.fpan`), erster Eintrag "Alle" setzt zurück, Auswahl schließt die Liste. Größen: immer XS bis XXL (bzw. `sizesFor(fc)` in einer Kategorie) plus eigene Sondergrößen; Größen ohne Teile ausgegraut (`.dim`). Farben und Marken nur die vorhandenen. `brandRow` ungenutzt.

## KI, Assistent, Wunsch → Schrank, Teilen (gebaut 07.12.2026)
- AUS: Marvin will keine laufenden Kosten. Die KI ist nur aktiv mit `ki:1` in `config.js` (`kiOn`), sonst kein Assistent-Knopf, keine Erkennungs-Knöpfe, keine Anfragen. Server-Funktion `ki` und `ki.sql` nicht eingerichtet. Wunsch → Schrank und Link aus Zwischenablage sind kostenlos und aktiv.
- Server: Edge Function `supabase/functions/ki/index.ts` (Name `ki`, Verify JWT an), Anthropic-SDK (`npm:@anthropic-ai/sdk@^1.17.0`), Modell `claude-opus-5-5`, effort low, Server-Fallback bei Ablehnung (`fallbacks:"default"`). Secret `ANTHROPIC_API_KEY` in Supabase > Edge Functions > Secrets (nie im Frontend). Modi: `json` (Bilderkennung, bis 4 Bilder base64) und `chat` (strukturierte Ausgabe `{text, items}` per json_schema, System-Prompt mit Schrank-Kontext gecacht). Tageslimit: `supabase/ki.sql` (Tabelle `ai_usage`, RPC `ai_tick`, 60/Tag/Konto, Admins frei), die Funktion ruft `ai_tick` mit dem Login des Nutzers auf. Fehlercodes nokey, setup, limit, busy, api → deutsche Texte in `KIERR`.
- App: `window.claude.use("sample")` ist jetzt echt (im Cloud-Modul, nur angemeldet und online) → Teil-Erkennung beim Foto (`autoDet`), Inspo-Erkennung (`det0`, läuft automatisch nach `addInsp`), Suchbegriffe (`find`) funktionieren.
- Assistent: runder Knopf `#kib` (Anfangsbuchstabe des Namens) über "Neues Teil", Fenster `#kip` (`kiR`, Zustand `KI`, Verlauf in localStorage `armoire-ki`, max. 40). Name in `S.kiName` (synchron, Standard "Ari"), ändern durch Tippen auf den Namen (`kiname`). Kontext `kiCtx` (Datum, Wetter, Stile, alle Teile mit ID/Wäsche/Tragen, Lieblingsoutfits). Antworten zeigen vorgeschlagene Teile als Bilder (`kiit` öffnet Bearbeiten), "Als Outfit speichern" (`kifav` → `S.fav`). Vorschlags-Chips `kisug`. Inspo: Knopf "Mit <Name> nachbauen" (`kiinsp`) in der Inspo-Liste und unter "Nachbauen".
- Wunschliste: "Gekauft: in den Schrank" (`wbuy`): mit Link → Link-Import startet automatisch (`imp.wi`), sonst mit Wunschfoto → Formular, sonst Galerie (`wbuyNext`). Beim Speichern (`ok`) wird der Wunsch abgehakt (`pend.wid`, `w.got`).
- Link-Import: "Link aus dem Shop" liest die Zwischenablage sofort und lädt, wenn ein Link drin ist. Teilen-Ziel: `manifest.json` `share_target` (nur Android/Chrome; iOS unterstützt das für Homescreen-Apps nicht), `shareIn()` liest `?url=`/`?text=`.
- Getestet mit Playwright, Supabase- und KI-Attrappe (ki.js) und der Funktion gegen eine nachgebaute Claude-API (Anfrageform geprüft), SQL gegen Postgres 16. Gegen die echte Claude-API noch nicht getestet.

## Datenschutz, Konto löschen, Aufräumen (gebaut 07.12.2026)
- Konto löschen (`ddel`): nur online, Rückfrage plus Eingabe "LÖSCHEN". Ablauf: RPC `delete_my_account(p_check:true)` prüft, ob `supabase/konto.sql` ausgeführt ist (sonst Hinweis, nichts gelöscht) → alle Dateien unter `<uid>/` im Bucket löschen (`delAllFiles`, Storage-API, weil neue Supabase-Projekte direktes SQL-DELETE auf storage.objects sperren) → `delete_my_account()` löscht records und auth.users, Feedback bleibt anonym → abmelden, `wipeLocal()` (S auf Standard, localStorage Session und `armoire-ki`), Sync-Meta neu.
- Meine Daten herunterladen (`dexp`): erst Abgleich, dann JSON `armoire-meine-daten-<datum>.json` mit Konto (id, E-Mail), `daten` (= S, Bilder als data-URL) und Assistent-Verlauf.
- Fotos aufräumen (`imgGC`): nach erfolgreichem Abgleich ohne offene Änderungen, höchstens alle 3 Tage (`CL.M.gc`). Sammelt alle `sbimg:`-Pfade aus nicht gelöschten records (seitenweise `range`), listet den Ordner im Bucket und löscht unbenutzte Dateien, die älter als 24 Std. sind.
- Datenschutz & Impressum: Ansicht `tab="legal"` (`legalView`), Links unten in den Einstellungen, im Konto-Bereich und am Login. Impressumsdaten aus `config.js` → `legal: {name, strasse, ort, mail}`, leer = "Angaben folgen". KI-Abschnitt erscheint nur mit `kiOn()`. Text ist kein Rechtsrat.
- Schriften lokal in `fonts/` (Fontsource, OFL) statt Google Fonts. Service-Worker-Cache siehe unten.
- Packliste: Abschnitt "Außerdem einpacken" (`PX`, `S.packx`, synchron): Unterwäsche und Socken je Tag, Kulturbeutel, eigene Einträge mit Anzahl ("2 Badehosen", `tpxa`), entfernen `tpxr`, abhaken über `tpc` mit `x:<id>`.
- Getestet mit Playwright und Supabase-Attrappe (Löschen inkl. fehlender SQL, offline, falsches Wort, zweites Gerät; Export; Aufräumen inkl. 24-Std.-Schutz und 3-Tage-Takt; Datenschutzseite; Packliste) und konto.sql gegen Postgres 16.

## Fix 07.12.2026 (abends)
- iPhone-Startbildschirm: Untere Leiste rutschte auf kurzen Seiten (Outfits, Anprobe) nach oben. Ursache: iOS-Fehler bei `black-translucent`, die Seite ist dort um die Statusleiste zu kurz. Fix: `html{min-height:calc(100% + env(safe-area-inset-top))}`.
- Start abgesichert: `render()` ist jetzt ein Wrapper um `render0()` mit `fixS()` (fehlende Felder an Teilen ergänzen) und try/catch; Fehler erscheinen als Karte "Da ist etwas schiefgelaufen" mit Meldung. Vorher konnte ein Anzeigefehler beim Start `cloudInit()` verhindern, dann stand in den Einstellungen "Konten werden gerade eingerichtet".
- Konto als eigener Menüpunkt: "···" → Extras, Einstellungen, Konto. Ansicht `tab="konto"` (`kontoView`: `acctCard()` plus Link Datenschutz). Aus den Einstellungen entfernt. Passwort-Zurücksetzen, Admin-Zurück, `stRender` und `chkAdmin` zeigen jetzt auf "konto". Datenschutz-"Zurück" führt zur vorherigen Ansicht (`lgBack`).

## Speicher, Bot-Schutz, Update-Hinweis (gebaut 07.12.2026)
- Fotos kleiner: Freisteller als WebP mit Transparenz (`alphaURL`, Erkennung zur Laufzeit in `WEBP`, sonst PNG; gemessen 42 statt 402 KB), weißer Grund JPEG .85, Drehen/Zuschneiden JPEG .8, Link-Import-Fotos 720 px, höchstens 4 weitere Fotos (`gal`). `shr` (Fotos verkleinern) erhält Transparenz bei PNG/WebP und verkleinert jetzt auch `gal`; `mem()` zählt `gal` mit. Ob iOS-Safari WebP erzeugen kann, ist auf dem Gerät zu prüfen, sonst bleibt es dort bei PNG.
- Bot-Schutz: Cloudflare Turnstile, nur aktiv mit `turnstile` (Site Key) in `config.js`. `capTok()` lädt das Skript erst beim Anmelden, Widget unsichtbar (`appearance:"interaction-only"`, Kasten `.tsb` erscheint nur bei Bedarf), Token geht als `captchaToken` an `signInWithPassword`, `signUp`, `resetPasswordForEmail`. Datenschutz-Abschnitt "Schutz vor Bots" erscheint nur mit Key. Secret Key nur in Supabase (Attack Protection). Reihenfolge für Marvin: erst Site Key in config.js, dann Captcha in Supabase einschalten (SUPABASE.md Schritt 10).
- Neue Version: Service Worker wird bei jeder Rückkehr in die App geprüft (`__swr.update()`); übernimmt ein neuer die Kontrolle (`controllerchange`, nicht bei der ersten Installation), erscheint oben "Neue Version da. Tippen zum Aktualisieren." (`#upd`, Handler `upd`). Dafür bei jeder Veröffentlichung den Cache-Namen in `sw.js` hochzählen (jetzt `armoire-v19`).
- Getestet mit Playwright (Turnstile-Attrappe: unsichtbar, mit Häkchen, Fehler; ohne Key kein Skript; Service-Worker-Update mit echtem SW; WebP) plus alle bisherigen Tests.

## Inspo: Erkennung und Google-Bildersuche (gebaut 08.12.2026)
- Fehler behoben: Die Suchansicht (`fnd`) blieb beim Tab-Wechsel offen und erschien auf jeder Seite. `t` und `mgo` setzen jetzt `fnd=null`.
- Kostenlose Erkennung auf dem Gerät (`localPieces`, ohne KI): Person freistellen (`segment`, sonst Hintergrund über `bgInfo`, bei randvollen Ausschnitten die Bildmitte), je Zeile Hauptfarbe ohne Hautpixel (`colName` über Helligkeit/Sättigung/Farbton, Ergebnis immer ein Schlüssel aus `COLS`), Farbabschnitte: oben = Oberteil, darunter = Hose, kurzer Abschnitt ganz unten mit anderer Farbe = Schuhe. Art über `pieceGuess`: gleiche Farbe im eigenen Schrank (Hoodies/Jacken/T-Shirts bzw. Hosen/Schuhe), sonst bei unter 12 Grad Hoodie, sonst T-Shirt. Teile tragen `auto:1`, Inspo `auto:1` → Hinweis "bitte prüfen". Läuft automatisch nach `addInsp` (über `det0`, wenn die KI aus ist) und über den Knopf "Teile erkennen" (jetzt immer sichtbar), ohne Doppelte. Getestet mit Testbildern und Marvins echter Inspo (beige Hoodie, weiße Jeans).
- Google-Bildersuche (`lensPrep`, `lensCard`, `lnsave`): in beiden Suchansichten (Inspo "Ähnliche online suchen", jetzt auch ohne eingetragene Teile, und Teil "ähnliche finden"). Angemeldet: Bild über `upImg` im Bucket, `createSignedUrl` (1 Std.), Link `https://lens.google.com/uploadbyurl?url=…` als normaler Link (vorab erzeugt, weil iOS Pop-ups nach await blockiert). Ohne Konto/offline: "Bild sichern" (Teilen-Menü bzw. Download) und "Google Lens öffnen". Datenschutz-Abschnitt 8 "Google-Bildersuche". Ob Google den Link im echten Betrieb annimmt, war in der Sandbox nicht prüfbar.

## "verkaufen?" nur nach Zeit (08.12.2026)
Marvin wollte das rote "verkaufen?" nicht bei neuen Teilen. Bisher war `bad(i)` = passt nicht zu den Inspo-Stilen (`fit<1`), dadurch waren alle Teile ohne Stil markiert und fielen sogar aus den Outfits. Jetzt: `bad(i)` = nicht getragen seit `cfg().sell` Tagen (Standard 180; Einstellungen › Schrank: 3 Monate, 6 Monate, 1 Jahr, Nie; Handler `sellD`). `gen()` schließt solche Teile nicht mehr aus. Filter-Chip "Verkaufen" nur sichtbar, wenn es Treffer gibt. Ausmisten nennt "passt nicht zu deinen Inspos" weiter als Info (`fit<1`). `age()` robust bei nicht-numerischen ids. Der Link "verkaufen" an jedem Teil bleibt.

## Inspo-Teile bearbeiten (08.12.2026)
Marvin hielt die immer sichtbare Hinzufügen-Zeile ("T-Shirt", "grau") für die Einstellung seines Teils. Jetzt: Teil-Chip antippen öffnet "Teil ändern" mit vorausgewählter Art und Farbe (Zustand `ipe` = "<inspo>.<teil>", Formular `ipeForm`, Handler `ipe`, `ipok`, `ipx`), Knopf "Teil zum Outfit hinzufügen" in der Knopfreihe neben "Teile erkennen" (nicht oben bei "Inspiration hinzufügen", das legt ein neues Bild an) öffnet "Teil hinzufügen" ohne vorgewählte Art. "Hauptfarben im Bild" nur, solange keine Teile da sind. Tab-/Menüwechsel schließt das Formular. Alter Handler `ap` ungenutzt.
Jede Inspo-Teil-Zeile (`ipRow`, `.ipr`) zeigt direkt ohne weiteren Tipp: das passende eigene Teil per `match` als Mini-Foto ("Im Schrank" / "Ähnlich im Schrank", Handler `ipit` öffnet Bearbeiten) bzw. "Nicht im Schrank", und "Online suchen" (Google Shopping mit Farbe + Art).

## Erkennung genauer, "ähnlich" ehrlich (08.12.2026)
- Marvins olivgrüner Pullover wurde "braun" und die dunkle Camo-Hose "gelb". Ursache: Jedes Pixel wurde einzeln benannt, Oliv lag genau zwischen braun und gelb, und der Saum zählte als eigene "Hose". Jetzt: `localPieces` nimmt je Zeile den Median der Farbe, glättet, bildet Abschnitte nach Farbabstand (`dist` < 42 zum Abschnittsdurchschnitt) und benennt erst den Durchschnitt jedes Abschnitts mit `colName`. Neue Farbe `oliv` (COLS, NEUT, IMPF, `colName`). Testbild von Marvin: `oliv` + `schwarz`.
- `match(p)`: nur gleiche Kategorie und gleiche Farbe (oder gleiche Art mit sehr naher Farbe aus `CLOSE`, z. B. schwarz/grau, navy/blau). Vorher reichte gleiche Art bei beliebiger Farbe (schwarzer Hoodie galt als ähnlich zu braunem). Ohne Treffer: "Nichts Ähnliches im Schrank". Wirkt auch auf Nachbauen und Kaufideen.
- Bekannt: feat.js/feat2.js "Wetter für genaue Koordinaten" schlägt auch mit älterem Stand fehl (Testerwartung, nicht App).
- Farbe `camouflage` (08.12.2026): in COLS als CSS-Verlauf (Punkte zeigen Muster), in NEUT, IMPF (`camo`, `tarn`). `domColors` nimmt nur Hex-Farben. Nur von Hand wählbar: Auf Marvins Bild ist die Camo-Hose zu 87 % schwarz, automatisch nicht sicher erkennbar. Mehrere Farben je Teil gibt es nicht.
- Schrank-Karten (08.12.2026): `.it` ist Flex-Spalte, `.m` füllt den Rest (`flex:1`), damit der weiße Textbereich bei kürzerem Text bis zum Kartenende reicht (vorher grauer Streifen unten). Schalter "Wäsche" (`.wsh`) sitzt absolut am unteren Rand der Karte (`.m.mw` mit Platz unten), bei allen Karten auf gleicher Höhe.
