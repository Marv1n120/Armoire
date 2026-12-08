-- Speicheranzeige für Admins (armoire). Einmal im SQL Editor ausführen.
-- Zeigt in der App unter Konto > Wünsche ansehen, wie viel Platz Fotos und Datenbank belegen.
-- Nur Admins (Tabelle admins) dürfen die Zahlen sehen. Es werden keine Inhalte gelesen, nur Größen.
create or replace function public.storage_usage()
returns json
language plpgsql
security definer
set search_path = public, storage, pg_catalog
as $$
begin
  if not public.is_admin() then
    raise exception 'forbidden';
  end if;
  return json_build_object(
    'bytes', (select coalesce(sum((metadata->>'size')::bigint), 0) from storage.objects where bucket_id = 'bilder'),
    'files', (select count(*) from storage.objects where bucket_id = 'bilder'),
    'users', (select count(*) from auth.users),
    'db', pg_database_size(current_database())
  );
end;
$$;
revoke all on function public.storage_usage() from public, anon;
grant execute on function public.storage_usage() to authenticated;
