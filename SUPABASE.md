# Konten einrichten (Supabase), Schritt für Schritt am iPad

Alles geht in Safari. Du brauchst etwa 15 Minuten. Mach die Schritte der Reihe nach.

## Schritt 1: Supabase-Konto
1. Öffne in Safari **supabase.com** und tippe auf **Start your project**.
2. Melde dich an (am einfachsten mit **Continue with GitHub**, dein GitHub-Konto hast du ja).

## Schritt 2: Projekt anlegen
1. Tippe auf **New project**.
2. **Name:** `armoire`
3. **Database Password:** auf **Generate a password** tippen. Das Passwort brauchst du für die App nicht, speichere es trotzdem in deinen Passwörtern.
4. **Region:** **Central EU (Frankfurt)** wählen (Daten bleiben in Deutschland).
5. Auf **Create new project** tippen und 1 bis 2 Minuten warten, bis das Projekt fertig ist.

## Schritt 3: Datenbank einrichten (einmal Text einfügen)
1. Öffne auf GitHub die Datei `supabase/setup.sql` (Branch `claude/supabase-account-system-s27wi3`).
2. Tippe oben rechts über dem Text auf das Symbol **Copy raw file** (zwei Rechtecke). Damit ist alles kopiert.
3. Zurück in Supabase: links im Menü **SQL Editor** (Symbol `>_`). Auf dem iPad ist das Menü evtl. hinter den drei Strichen oben links.
4. Tippe in das große Textfeld, füge ein (lange tippen, **Einsetzen**) und tippe unten rechts auf **Run**.
5. Unten muss **Success. No rows returned** stehen. Falls Supabase fragt, ob du "destructive operations" wirklich ausführen willst: **Run this query** bestätigen (das sind nur die "drop policy if exists"-Zeilen, es wird nichts gelöscht).

## Schritt 4: Adresse der App eintragen
Damit der Bestätigungs-Link aus der E-Mail auf deiner App landet (und nicht auf einer Fehlerseite).
1. Links im Menü **Authentication**, dann **URL Configuration**.
2. Bei **Site URL** eintragen: `https://marv1n120.github.io/Armoire/` und **Save changes**.
3. Darunter bei **Redirect URLs** auf **Add URL**, eintragen: `https://marv1n120.github.io/Armoire/**` und speichern.

Hinweis: Die E-Mail-Vorlagen lassen sich ohne eigenen E-Mail-Versand nicht ändern. Brauchen wir auch nicht: Die App nutzt E-Mail und Passwort, die normalen Supabase-Mails reichen.

## Schritt 5: Zugangsdaten in die App eintragen
1. In Supabase links ganz unten **Project Settings** (Zahnrad), dann **API Keys**.
2. Du brauchst zwei Dinge:
   - die **Project URL** (sieht aus wie `https://abcdefgh.supabase.co`, steht unter **Data API** oder oben auf der Projektseite)
   - den **Publishable key** (beginnt mit `sb_publishable_`). Falls es den nicht gibt: den **anon public** Key.
3. **Niemals** den **Secret key** oder **service_role** Key verwenden oder irgendwem schicken.
4. Einfachster Weg: Schick mir beide Werte hier im Chat, ich trage sie ein. Sie sind dafür gemacht, öffentlich zu sein.
   Selbst machen: auf GitHub die Datei `config.js` öffnen, Stift-Symbol (**Edit**), die beiden Werte zwischen die Anführungszeichen setzen, **Commit changes**.

## Schritt 6: Konto anlegen und anmelden
1. App öffnen, oben rechts **···**, dann **Konto**.
2. Unter **Konto** deine E-Mail und ein Passwort (mind. 8 Zeichen) eingeben, **Neues Konto** tippen.
3. In deinem Postfach kommt eine E-Mail von Supabase ("Confirm your signup"). Tippe auf den Link darin. Er öffnet Safari, das ist richtig so.
4. Zurück in die App, E-Mail und Passwort eingeben, **Anmelden**. Alles, was schon auf dem iPad ist, wird jetzt hochgeladen.
5. Passwort vergessen? E-Mail eintragen, **Passwort vergessen?** tippen, Link in der E-Mail öffnen, in Safari neues Passwort festlegen, dann in der App damit anmelden.

## Schritt 7: Dich zum Admin machen
1. Auf GitHub `supabase/admin.sql` öffnen, **Copy raw file**.
2. In Supabase **SQL Editor**, oben **+** (neue Abfrage), einfügen.
3. Im Text `DEINE-EMAIL` durch deine E-Mail ersetzen (die Anführungszeichen bleiben).
4. **Run**. Unten muss deine E-Mail erscheinen.
5. In der App: oben rechts **···**, dann **Konto** öffnen, **Jetzt abgleichen** tippen. Jetzt erscheint **Wünsche ansehen**.

Alternative ohne App: In Supabase links **Table Editor**, Tabelle **feedback**. Da stehen alle Nachrichten.

## Schritt 8: Konto löschen einrichten (einmal Text einfügen)
Damit Nutzer ihr Konto in der App selbst löschen können (Pflicht laut Datenschutz):
1. Öffne in GitHub die Datei `supabase/konto.sql` und tippe oben rechts auf das Kopieren-Symbol ("Copy raw file").
2. In Supabase links auf **SQL Editor**, dann auf **+** (neue Abfrage).
3. Text einfügen und unten rechts auf **Run** tippen. Es sollte "Success. No rows returned" erscheinen.

## Schritt 9: Impressum ausfüllen
1. Öffne in GitHub die Datei `config.js` und tippe auf den Stift (Bearbeiten).
2. Trag bei `name`, `strasse`, `ort` und `mail` deine Angaben zwischen die Anführungszeichen ein, z. B. `ort: "12345 Musterstadt"`.
3. Unten auf **Commit changes** tippen.
Die Angaben sind öffentlich sichtbar (so will es das Gesetz). Nimm für `mail` am besten eine eigene Adresse nur für die App.

## Schritt 10: Schutz vor Fake-Anmeldungen (kostenlos, Cloudflare Turnstile)
Wichtig: genau in dieser Reihenfolge, sonst kann sich niemand mehr anmelden.

Teil A: Schlüssel bei Cloudflare holen
1. Öffne **dash.cloudflare.com/sign-up** und lege ein kostenloses Konto an (E-Mail und Passwort, E-Mail bestätigen).
2. Tippe links im Menü auf **Turnstile** (eventuell erst auf das Menü-Symbol oben links tippen).
3. Tippe auf **Add widget** (bzw. **Widget hinzufügen**).
4. Widget name: **armoire**.
5. Bei **Hostname** auf **Add custom hostnames** tippen, **marv1n120.github.io** eintragen und hinzufügen.
6. Widget Mode: **Managed** lassen. Die Frage nach "Pre-clearance" mit **No** beantworten.
7. Auf **Create** tippen. Du siehst jetzt zwei Schlüssel: **Site Key** und **Secret Key**. Lass die Seite offen.

Teil B: Site Key in die App
1. Öffne auf GitHub die Datei `config.js` und tippe auf den Stift.
2. Kopiere den **Site Key** zwischen die Anführungszeichen bei `turnstile: ""`.
3. Unten **Commit changes** tippen. Warte 2 Minuten, dann die App ganz schließen und neu öffnen.

Teil C: Secret Key in Supabase
1. In Supabase links **Authentication**, dann **Attack Protection** (manchmal unter "Configuration" oder "Bot and Abuse Protection").
2. **Enable Captcha protection** einschalten.
3. Bei **Choose Captcha Provider** **Turnstile by Cloudflare** wählen.
4. Den **Secret Key** einfügen und **Save** tippen.
5. Test: In der App abmelden und wieder anmelden. Klappt das, ist alles fertig.

Wenn danach niemand mehr reinkommt: In Supabase den Schalter aus Teil C wieder ausschalten und mir Bescheid geben.

## Gut zu wissen
- **Offline:** Die App funktioniert ohne Internet weiter. Änderungen werden übertragen, sobald wieder Netz da ist. Unter ··· › Konto steht, ob noch etwas wartet.
- **Zwei Geräte ändern dasselbe Teil:** Die spätere Änderung gewinnt.
- **E-Mail-Grenze:** Supabase verschickt von sich aus nur wenige E-Mails pro Stunde und nur an Mitglieder deines Supabase-Teams (Bestätigung und Passwort vergessen). Für dich zum Testen reicht das. Bevor andere Leute sich anmelden, brauchen wir einen eigenen E-Mail-Versand (z. B. Resend, kostenlos für kleine Mengen). Sag Bescheid, dann erkläre ich das.
- **Kosten:** Der Gratis-Tarif reicht für den Anfang (500 MB Datenbank, 1 GB Bilder). Fotos gelöschter Teile räumt die App alle paar Tage selbst auf. Gratis-Projekte werden nach 7 Tagen ohne Nutzung pausiert und lassen sich im Dashboard mit einem Tipp wieder starten.

## KI einrichten (optional, kostet Geld; derzeit nicht genutzt)
0. In `config.js` `ki:1` ergänzen, sonst bleibt die KI in der App aus.
1. Auf console.anthropic.com ein Konto anlegen, unter Billing Guthaben aufladen, unter API Keys einen Schlüssel erstellen und kopieren. Den Schlüssel niemandem schicken.
2. Supabase > Edge Functions > Secrets > Add new secret: Name `ANTHROPIC_API_KEY`, Wert = der Schlüssel, speichern.
3. Supabase > SQL Editor: Inhalt von `supabase/ki.sql` einfügen, Run.
4. Supabase > Edge Functions > Deploy a new function > Via Editor: Code aus `supabase/functions/ki/index.ts` einfügen, Name genau `ki`, Deploy. Unter Settings muss die Adresse auf `/functions/v1/ki` enden, "Verify JWT" bleibt an.
