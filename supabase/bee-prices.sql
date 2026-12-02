-- Cijena roja / Cijena matice — Pčelinjak Ljubojević
-- Run this whole file once in the Supabase SQL Editor (Dashboard → SQL Editor → New query)
-- BEFORE deploying the code that uses it. Safe to re-run.
--
-- Until this table exists (or if it can't be read) the site shows "Po dogovoru"
-- for Rojevi and Matice instead of a price.

-- price = whole KM (1–9999). NULL = no price set → "Po dogovoru".
create table if not exists "Bee_prices" (
  id text primary key check (id in ('matice', 'rojevi')),
  price integer check (price is null or price between 1 and 9999)
);

insert into "Bee_prices" (id, price) values
  ('matice', 20),
  ('rojevi', 80)
on conflict (id) do nothing;

-- RLS: public read (the storefront shows the prices), admin-only write.
alter table "Bee_prices" enable row level security;

drop policy if exists "public read bee prices" on "Bee_prices";
create policy "public read bee prices"
  on "Bee_prices" for select to anon, authenticated using (true);

drop policy if exists "admin write bee prices" on "Bee_prices";
create policy "admin write bee prices"
  on "Bee_prices" for all to authenticated
  using (exists (select 1 from "allowed_emails" ae where ae.email = auth.email()))
  with check (exists (select 1 from "allowed_emails" ae where ae.email = auth.email()));
