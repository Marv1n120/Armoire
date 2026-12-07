-- armoire: Einrichtung der Datenbank in Supabase.
-- Einmal komplett in Supabase > SQL Editor einfügen und auf "Run" tippen.
-- Darf auch mehrmals ausgeführt werden, es geht nichts kaputt.

-- 1. Daten der Nutzer (Teile, Inspos, Wünsche, Einstellungen).
--    Jede Zeile ist ein Eintrag: kind = items / insp / wish / k (Einstellung), id = Kennung.
create table if not exists public.records (
  user_id    uuid not null default auth.uid() references auth.users(id) on delete cascade,
  kind       text not null,
  id         text not null,
  data       jsonb,
  deleted    boolean not null default false,
  updated_at timestamptz not null default clock_timestamp(),
  primary key (user_id, kind, id)
);
create index if not exists records_user_updated on public.records (user_id, updated_at);

create or replace function public.touch_updated_at() returns trigger
language plpgsql as $$
begin
  new.updated_at := clock_timestamp();
  return new;
end $$;

drop trigger if exists records_touch on public.records;
create trigger records_touch before insert or update on public.records
  for each row execute function public.touch_updated_at();

alter table public.records enable row level security;
drop policy if exists "records_own" on public.records;
create policy "records_own" on public.records for all to authenticated
  using (user_id = auth.uid()) with check (user_id = auth.uid());

-- 2. Admins (wer Wünsche & Vorschläge lesen darf).
create table if not exists public.admins (
  user_id uuid primary key references auth.users(id) on delete cascade
);
alter table public.admins enable row level security;
-- Keine Policies: niemand kann die Tabelle über die App lesen oder ändern.

create or replace function public.is_admin() returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.admins where user_id = auth.uid());
$$;
grant execute on function public.is_admin() to anon, authenticated;

-- 3. Wünsche & Vorschläge aus den Einstellungen.
create table if not exists public.feedback (
  id         bigint generated always as identity primary key,
  created_at timestamptz not null default now(),
  client_id  text unique,
  user_id    uuid references auth.users(id) on delete set null,
  email      text,
  kind       text not null default 'Wunsch',
  text       text not null,
  status     text not null default 'neu',
  constraint feedback_kind check (kind in ('Wunsch','Idee','Fehler')),
  constraint feedback_len check (char_length(text) between 1 and 5000),
  constraint feedback_status check (status in ('neu','erledigt'))
);

-- Gesendet wird nur über diese Funktion. Absender und E-Mail setzt der Server selbst,
-- doppelt gesendete Nachrichten (gleiche client_id) werden ignoriert.
drop trigger if exists feedback_fill on public.feedback;
drop function if exists public.feedback_fill();

create or replace function public.send_feedback(p_client_id text, p_kind text, p_text text) returns void
language plpgsql security definer set search_path = public as $$
begin
  if auth.uid() is not null and (select count(*) from public.feedback
      where user_id = auth.uid() and created_at > now() - interval '1 hour') >= 30 then
    raise exception 'Zu viele Nachrichten, bitte später noch einmal.';
  end if;
  insert into public.feedback (client_id, user_id, email, kind, text)
  values (left(p_client_id, 64), auth.uid(),
          (select email from auth.users where id = auth.uid()),
          p_kind, left(p_text, 5000))
  on conflict (client_id) do nothing;
end $$;
revoke all on function public.send_feedback(text, text, text) from public;
grant execute on function public.send_feedback(text, text, text) to anon, authenticated;

alter table public.feedback enable row level security;
drop policy if exists "feedback_insert" on public.feedback;
drop policy if exists "feedback_admin_read" on public.feedback;
drop policy if exists "feedback_admin_update" on public.feedback;
drop policy if exists "feedback_admin_delete" on public.feedback;
create policy "feedback_admin_read" on public.feedback for select to authenticated using (public.is_admin());
create policy "feedback_admin_update" on public.feedback for update to authenticated using (public.is_admin()) with check (public.is_admin());
create policy "feedback_admin_delete" on public.feedback for delete to authenticated using (public.is_admin());

-- 4. Bilder-Speicher: privat, jeder Nutzer nur in seinem eigenen Ordner.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('bilder', 'bilder', false, 5242880, array['image/jpeg','image/png','image/webp','image/gif'])
on conflict (id) do nothing;

drop policy if exists "bilder_read" on storage.objects;
drop policy if exists "bilder_insert" on storage.objects;
drop policy if exists "bilder_delete" on storage.objects;
create policy "bilder_read" on storage.objects for select to authenticated
  using (bucket_id = 'bilder' and (storage.foldername(name))[1] = auth.uid()::text);
create policy "bilder_insert" on storage.objects for insert to authenticated
  with check (bucket_id = 'bilder' and (storage.foldername(name))[1] = auth.uid()::text);
create policy "bilder_delete" on storage.objects for delete to authenticated
  using (bucket_id = 'bilder' and (storage.foldername(name))[1] = auth.uid()::text);

-- 5. Freigaben für die App (neue Supabase-Projekte geben Tabellen nicht mehr automatisch frei).
grant usage on schema public to anon, authenticated;
grant select, insert, update, delete on public.records to authenticated;
grant select, update, delete on public.feedback to authenticated;
grant select on public.admins to authenticated;

-- 6. Konto löschen (DSGVO): löscht Konto und Einträge, Feedback wird anonymisiert.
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
