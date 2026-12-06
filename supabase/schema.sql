-- Śledzik KTF: run once in the NEW Supabase project → SQL Editor (safe to run again).
-- Multi-event: each host owns events; guests can only *add* a reply through
-- submit_rsvp() and can never read anyone's answers.

create table if not exists public.events (
  id uuid primary key default gen_random_uuid(),
  slug text unique not null,
  owner_id uuid not null default auth.uid() references auth.users on delete cascade,
  created_at timestamptz not null default now()
);

create table if not exists public.rsvps (
  id uuid primary key default gen_random_uuid(),
  event_id uuid not null references public.events on delete cascade,
  name text not null check (char_length(name) between 1 and 80),
  answers jsonb not null default '{}'::jsonb,   -- attending, plus_one, message, any custom fields
  created_at timestamptz not null default now()
);
create index if not exists rsvps_event_idx on public.rsvps(event_id, created_at);

alter table public.events enable row level security;
alter table public.rsvps  enable row level security;

drop policy if exists "own events" on public.events;
create policy "own events" on public.events for all
  using (owner_id = auth.uid()) with check (owner_id = auth.uid());

drop policy if exists "read own rsvps" on public.rsvps;
create policy "read own rsvps" on public.rsvps for select
  using (exists (select 1 from public.events e where e.id = event_id and e.owner_id = auth.uid()));
drop policy if exists "delete own rsvps" on public.rsvps;
create policy "delete own rsvps" on public.rsvps for delete
  using (exists (select 1 from public.events e where e.id = event_id and e.owner_id = auth.uid()));
-- no insert/update policy: guests go through the function below
-- this project doesn't auto-grant new tables to the API roles: only the edge
-- function (service_role) touches tables directly; guests/host use the functions below
revoke all on public.events, public.rsvps from anon, authenticated;
grant select, insert, update, delete on public.events, public.rsvps to service_role;

create or replace function public.submit_rsvp(p_slug text, p_name text, p_answers jsonb)
returns void language plpgsql security definer set search_path = public as $$
declare eid uuid; recent int;
begin
  select id into eid from public.events where slug = p_slug;
  if eid is null then raise exception 'unknown event'; end if;
  if p_name is null or char_length(trim(p_name)) = 0 or char_length(p_name) > 80 then raise exception 'bad name'; end if;
  if jsonb_typeof(p_answers) <> 'object' or pg_column_size(p_answers) > 4000 then raise exception 'bad answers'; end if;
  -- crude flood guard: max 300 replies per event per hour
  select count(*) into recent from public.rsvps where event_id = eid and created_at > now() - interval '1 hour';
  if recent > 300 then raise exception 'slow down'; end if;
  insert into public.rsvps (event_id, name, answers) values (eid, trim(p_name), p_answers);
end $$;

grant execute on function public.submit_rsvp(text, text, jsonb) to anon, authenticated;

alter table public.events alter column owner_id drop not null;

-- ── added 2026-11-15: no host login. The guest list opens with a private link
-- (admin.html#k=<key>); only the key's sha256 lives here. ──
create extension if not exists pgcrypto with schema extensions;
alter table public.events add column if not exists admin_key_hash text;

create or replace function public.host_event(p_slug text, p_key text)
returns uuid language sql stable security definer set search_path = public, extensions as $$
  select id from public.events
  where slug = p_slug and admin_key_hash is not null
    and admin_key_hash = encode(digest(coalesce(p_key,''), 'sha256'), 'hex');
$$;
revoke execute on function public.host_event(text, text) from public, anon, authenticated;

create or replace function public.host_rsvps(p_slug text, p_key text)
returns setof public.rsvps language plpgsql security definer set search_path = public as $$
declare eid uuid := public.host_event(p_slug, p_key);
begin
  if eid is null then raise exception 'not allowed'; end if;
  return query select * from public.rsvps where event_id = eid order by created_at;
end $$;

create or replace function public.host_delete_rsvp(p_slug text, p_key text, p_id uuid)
returns void language plpgsql security definer set search_path = public as $$
declare eid uuid := public.host_event(p_slug, p_key);
begin
  if eid is null then raise exception 'not allowed'; end if;
  delete from public.rsvps where id = p_id and event_id = eid;
end $$;
grant execute on function public.host_rsvps(text, text) to anon, authenticated;
grant execute on function public.host_delete_rsvp(text, text, uuid) to anon, authenticated;

-- ── event settings (site, sender, host notification, date for the clean-up) ──
alter table public.events add column if not exists site text;
alter table public.events add column if not exists sender text;
alter table public.events add column if not exists event_date date;
alter table public.events add column if not exists notify boolean not null default false;
alter table public.events add column if not exists notify_to text;

-- the one event. Only the sha256 of the private guest-list key lives here.
insert into public.events (slug, owner_id, site, sender, event_date, notify, admin_key_hash)
values ('ktf-sledzik-2026', null, 'https://kissthefrog.cotoaleksandra.com', 'Kiss the Frog', '2026-12-10', true,
        '86322da0f820c2216ac62d2cce1e9041c2f4dbb4b02483c1343b67b185411546')
on conflict (slug) do update set site = excluded.site, sender = excluded.sender, event_date = excluded.event_date,
  notify = excluded.notify, admin_key_hash = excluded.admin_key_hash;

-- privacy: guests' replies are deleted 30 days after the event
create or replace function public.purge_old_rsvps()
returns integer language plpgsql security definer set search_path = public as $$
declare n integer;
begin
  delete from public.rsvps r using public.events e
   where r.event_id = e.id and e.event_date is not null and e.event_date < current_date - 30;
  get diagnostics n = row_count;
  return n;
end $$;
revoke execute on function public.purge_old_rsvps() from public, anon, authenticated;
create extension if not exists pg_cron;
select cron.unschedule('purge-old-rsvps') where exists (select 1 from cron.job where jobname = 'purge-old-rsvps');
select cron.schedule('purge-old-rsvps', '0 3 * * *', 'select public.purge_old_rsvps()');

select slug, site, sender, event_date, notify from public.events;
