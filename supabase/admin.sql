-- Macht ein Konto zum Admin (darf Wünsche & Vorschläge lesen).
-- Vorher: einmal in der App mit dieser E-Mail anmelden.
-- Dann unten DEINE-EMAIL ersetzen (die Anführungszeichen bleiben stehen) und auf "Run" tippen.
insert into public.admins (user_id)
select id from auth.users where email = lower('DEINE-EMAIL')
on conflict do nothing;

-- Kontrolle: hier muss jetzt deine E-Mail stehen.
select u.email from public.admins a join auth.users u on u.id = a.user_id;
