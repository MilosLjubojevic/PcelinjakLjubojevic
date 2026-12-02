-- Dostava (shipping) pricing by weight — Pčelinjak Ljubojević
-- Run this whole file once in the Supabase SQL Editor (Dashboard → SQL Editor → New query)
-- BEFORE deploying the code that uses it. Safe to re-run.

-- ─────────────────────────────────────────────────────────────────────────
-- 1. Težinski razredi: exactly three weight bands, edited from /admin/dostava
--    max_kg is the inclusive upper limit; price is in KM.
-- ─────────────────────────────────────────────────────────────────────────
create table if not exists "Shipping_tiers" (
  id smallint primary key check (id between 1 and 3),
  max_kg numeric(6,2) not null check (max_kg > 0),
  price numeric(8,2) not null check (price >= 0)
);

insert into "Shipping_tiers" (id, max_kg, price) values
  (1, 10, 13),
  (2, 20, 20),
  (3, 31.5, 30)
on conflict (id) do nothing;

-- ─────────────────────────────────────────────────────────────────────────
-- 2. Settings: a single row. free_shipping_min = order subtotal (KM) from
--    which Cijena dostave is 0. NULL = Besplatna dostava is off.
-- ─────────────────────────────────────────────────────────────────────────
create table if not exists "Shipping_settings" (
  id smallint primary key default 1 check (id = 1),
  free_shipping_min numeric(8,2) check (free_shipping_min is null or free_shipping_min > 0)
);

insert into "Shipping_settings" (id, free_shipping_min) values (1, null)
on conflict (id) do nothing;

-- ─────────────────────────────────────────────────────────────────────────
-- 3. Orders remember the fee they were charged. Existing orders all paid 15 KM.
-- ─────────────────────────────────────────────────────────────────────────
alter table "Orders" add column if not exists shipping_cost numeric(8,2);
update "Orders" set shipping_cost = 15 where shipping_cost is null;

-- ─────────────────────────────────────────────────────────────────────────
-- 4. RLS: public read (the storefront shows the prices), admin-only write.
-- ─────────────────────────────────────────────────────────────────────────
alter table "Shipping_tiers" enable row level security;
alter table "Shipping_settings" enable row level security;

drop policy if exists "public read shipping tiers" on "Shipping_tiers";
create policy "public read shipping tiers"
  on "Shipping_tiers" for select to anon, authenticated using (true);

drop policy if exists "admin write shipping tiers" on "Shipping_tiers";
create policy "admin write shipping tiers"
  on "Shipping_tiers" for all to authenticated
  using (exists (select 1 from "allowed_emails" ae where ae.email = auth.email()))
  with check (exists (select 1 from "allowed_emails" ae where ae.email = auth.email()));

drop policy if exists "public read shipping settings" on "Shipping_settings";
create policy "public read shipping settings"
  on "Shipping_settings" for select to anon, authenticated using (true);

drop policy if exists "admin write shipping settings" on "Shipping_settings";
create policy "admin write shipping settings"
  on "Shipping_settings" for all to authenticated
  using (exists (select 1 from "allowed_emails" ae where ae.email = auth.email()))
  with check (exists (select 1 from "allowed_emails" ae where ae.email = auth.email()));
