-- VendorShield demo schema. Tables are prefixed vs_ so they can live alongside other apps.
create table if not exists public.vs_vendors (
  id text primary key,
  data jsonb not null,
  updated_at timestamptz not null default now()
);
create table if not exists public.vs_alerts (
  id text primary key,
  data jsonb not null,
  updated_at timestamptz not null default now()
);
alter table public.vs_vendors enable row level security;
alter table public.vs_alerts enable row level security;

-- DEMO ONLY: the public demo (no real login) may read and write these two tables.
-- They hold fictional data only. For production, replace with auth.uid()/tenant-scoped policies.
create policy "vs demo read vendors" on public.vs_vendors for select to anon, authenticated using (true);
create policy "vs demo insert vendors" on public.vs_vendors for insert to anon, authenticated with check (true);
create policy "vs demo update vendors" on public.vs_vendors for update to anon, authenticated using (true) with check (true);
create policy "vs demo delete vendors" on public.vs_vendors for delete to anon, authenticated using (true);
create policy "vs demo read alerts" on public.vs_alerts for select to anon, authenticated using (true);
create policy "vs demo insert alerts" on public.vs_alerts for insert to anon, authenticated with check (true);
create policy "vs demo update alerts" on public.vs_alerts for update to anon, authenticated using (true) with check (true);
create policy "vs demo delete alerts" on public.vs_alerts for delete to anon, authenticated using (true);
grant select, insert, update, delete on public.vs_vendors, public.vs_alerts to anon, authenticated;
