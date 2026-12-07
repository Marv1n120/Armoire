-- armoire: Tageslimit für die KI (Assistent, Bilderkennung).
-- Einmal komplett in Supabase > SQL Editor einfügen und auf "Run" tippen. Darf mehrmals ausgeführt werden.
-- Jedes Konto darf pro Tag höchstens 60 KI-Anfragen stellen, Admins unbegrenzt.
-- Das Limit änderst du unten bei "60".

create table if not exists public.ai_usage (
  user_id uuid not null references auth.users(id) on delete cascade,
  day     date not null default current_date,
  n       int  not null default 0,
  primary key (user_id, day)
);
alter table public.ai_usage enable row level security;
-- Keine Policies: gezählt wird nur über die Funktion unten.

create or replace function public.ai_tick() returns boolean
language plpgsql security definer set search_path = public as $$
declare c int;
begin
  if auth.uid() is null then return false; end if;
  insert into public.ai_usage (user_id, day, n) values (auth.uid(), current_date, 1)
  on conflict (user_id, day) do update set n = public.ai_usage.n + 1
  returning n into c;
  return c <= 60 or public.is_admin();
end $$;
revoke all on function public.ai_tick() from public, anon;
grant execute on function public.ai_tick() to authenticated;
