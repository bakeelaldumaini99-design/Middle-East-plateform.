-- ============================================================================
-- Guide backend: catalog of universities, majors, destinations, tests, articles,
-- services; announcements; and service requests. Safe to run more than once.
-- Run in: Supabase dashboard -> SQL Editor (needs public.is_admin() from schema.sql).
-- ============================================================================

create table if not exists public.catalog_items (
  id uuid primary key default gen_random_uuid(),
  kind text not null check (kind in ('university','major','destination','test','article','service','job','scholarship','language')),
  slug text not null,
  title jsonb not null,                 -- {"ar":"..","en":"..","zh":".."}
  summary jsonb,
  body jsonb,
  country text default 'CN',
  city text,
  level text,
  url text,
  image_url text,
  tags text[] not null default '{}',
  meta jsonb not null default '{}',
  published boolean not null default true,
  position int not null default 0,
  created_at timestamptz not null default now(),
  unique (kind, slug)
);
create index if not exists catalog_kind_idx on public.catalog_items(kind, position);

create table if not exists public.announcements (
  id uuid primary key default gen_random_uuid(),
  title jsonb not null,
  body jsonb,
  url text,
  published boolean not null default true,
  created_at timestamptz not null default now()
);

create table if not exists public.service_requests (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(name) between 1 and 120),
  contact text not null check (char_length(contact) between 3 and 160),
  message text check (char_length(message) <= 2000),
  item_slug text,
  status text not null default 'new' check (status in ('new','done')),
  created_at timestamptz not null default now()
);

alter table public.catalog_items enable row level security;
alter table public.announcements enable row level security;
alter table public.service_requests enable row level security;

drop policy if exists p_cat_read on public.catalog_items;
create policy p_cat_read on public.catalog_items for select using (published or public.is_admin());
drop policy if exists p_cat_admin on public.catalog_items;
create policy p_cat_admin on public.catalog_items for all using (public.is_admin()) with check (public.is_admin());

drop policy if exists p_ann_read on public.announcements;
create policy p_ann_read on public.announcements for select using (published or public.is_admin());
drop policy if exists p_ann_admin on public.announcements;
create policy p_ann_admin on public.announcements for all using (public.is_admin()) with check (public.is_admin());

-- anyone may send a request; only admins can read or change them
drop policy if exists p_req_insert on public.service_requests;
create policy p_req_insert on public.service_requests for insert with check (status = 'new');
drop policy if exists p_req_admin on public.service_requests;
create policy p_req_admin on public.service_requests for all using (public.is_admin()) with check (public.is_admin());

grant select on public.catalog_items, public.announcements to anon, authenticated;
grant insert on public.service_requests to anon, authenticated;

-- Existing databases: allow the 'scholarship' and 'language' kinds (added after the first release).
alter table public.catalog_items drop constraint if exists catalog_items_kind_check;
alter table public.catalog_items add constraint catalog_items_kind_check
  check (kind in ('university','major','destination','test','article','service','job','scholarship','language'));
