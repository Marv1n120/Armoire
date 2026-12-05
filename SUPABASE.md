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

## Schritt 4: E-Mail mit Code statt Link
Warum: Ein Anmelde-Link würde auf dem iPad in Safari aufgehen und nicht in der App auf dem Startbildschirm. Mit einem Code tippst du die Zahl einfach in der App ein.
1. Links im Menü **Authentication**, dann **Emails** (oder **Email Templates**).
2. Oben **Magic Link** wählen. Im Feld **Subject** eintragen: `Dein Anmeldecode für armoire`
3. Im großen Feld **Body** alles löschen und das hier einfügen:
   ```
   <h2>Dein Code für armoire</h2>
   <p>Gib diesen Code in der App ein:</p>
   <p style="font-size:28px;letter-spacing:4px"><b>{{ .Token }}</b></p>
   <p>Der Code gilt eine Stunde. Wenn du das nicht warst, ignoriere diese E-Mail.</p>
   ```
4. **Save changes** tippen.
5. Oben **Confirm signup** wählen und genau dasselbe machen (gleicher Betreff, gleicher Text). Diese E-Mail bekommen neue Nutzer beim allerersten Mal.

## Schritt 5: Zugangsdaten in die App eintragen
1. In Supabase links ganz unten **Project Settings** (Zahnrad), dann **API Keys**.
2. Du brauchst zwei Dinge:
   - die **Project URL** (sieht aus wie `https://abcdefgh.supabase.co`, steht unter **Data API** oder oben auf der Projektseite)
   - den **Publishable key** (beginnt mit `sb_publishable_`). Falls es den nicht gibt: den **anon public** Key.
3. **Niemals** den **Secret key** oder **service_role** Key verwenden oder irgendwem schicken.
4. Einfachster Weg: Schick mir beide Werte hier im Chat, ich trage sie ein. Sie sind dafür gemacht, öffentlich zu sein.
   Selbst machen: auf GitHub die Datei `config.js` öffnen, Stift-Symbol (**Edit**), die beiden Werte zwischen die Anführungszeichen setzen, **Commit changes**.

## Schritt 6: Anmelden
1. App öffnen, oben rechts **···**, dann **Einstellungen**.
2. Unter **Konto** deine E-Mail eingeben, **Code per E-Mail senden**.
3. Code aus der E-Mail eintippen, **Anmelden**. Alles, was schon auf dem iPad ist, wird jetzt hochgeladen (mit vielen Fotos dauert das beim ersten Mal etwas).

## Schritt 7: Dich zum Admin machen
1. Auf GitHub `supabase/admin.sql` öffnen, **Copy raw file**.
2. In Supabase **SQL Editor**, oben **+** (neue Abfrage), einfügen.
3. Im Text `DEINE-EMAIL` durch deine E-Mail ersetzen (die Anführungszeichen bleiben).
4. **Run**. Unten muss deine E-Mail erscheinen.
5. In der App: Einstellungen öffnen, **Jetzt abgleichen** tippen. Jetzt erscheint **Wünsche ansehen**.

Alternative ohne App: In Supabase links **Table Editor**, Tabelle **feedback**. Da stehen alle Nachrichten.

## Gut zu wissen
- **Offline:** Die App funktioniert ohne Internet weiter. Änderungen werden übertragen, sobald wieder Netz da ist. In den Einstellungen steht, ob noch etwas wartet.
- **Zwei Geräte ändern dasselbe Teil:** Die spätere Änderung gewinnt.
- **E-Mail-Grenze:** Supabase verschickt von sich aus nur wenige E-Mails pro Stunde und nur an Mitglieder deines Supabase-Teams. Für dich zum Testen reicht das. Bevor andere Leute sich anmelden, brauchen wir einen eigenen E-Mail-Versand (z. B. Resend, kostenlos für kleine Mengen). Sag Bescheid, dann erkläre ich das.
- **Kosten:** Der Gratis-Tarif reicht für den Anfang (500 MB Datenbank, 1 GB Bilder). Gratis-Projekte werden nach 7 Tagen ohne Nutzung pausiert und lassen sich im Dashboard mit einem Tipp wieder starten.
