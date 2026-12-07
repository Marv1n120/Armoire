-- armoire: Konto löschen (DSGVO). Einmal komplett in Supabase > SQL Editor einfügen und auf "Run" tippen.
-- Darf mehrmals ausgeführt werden. Die App löscht zuerst die Fotos des Nutzers aus dem Speicher
-- und ruft dann diese Funktion auf. Sie löscht das Konto samt allen Einträgen (records).
-- Wünsche & Vorschläge bleiben erhalten, aber ohne Namen und E-Mail.

-- Mit p_check = true wird nichts gelöscht: so prüft die App vorher, ob alles eingerichtet ist.
create or replace function public.delete_my_account(p_check boolean default false) returns boolean
language plpgsql security definer set search_path = public, auth as $$
declare uid uuid := auth.uid();
begin
  if uid is null then raise exception 'Nicht angemeldet'; end if;
  if p_check then return true; end if;
  update public.feedback set user_id = null, email = null where user_id = uid;
  delete from public.records where user_id = uid;
  delete from auth.users where id = uid;
  return true;
end $$;
revoke all on function public.delete_my_account(boolean) from public, anon;
grant execute on function public.delete_my_account(boolean) to authenticated;
