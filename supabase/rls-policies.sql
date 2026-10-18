-- Security hardening for Pčelinjak Ljubojević
-- Run this whole file once in the Supabase SQL Editor (Dashboard → SQL Editor → New query).
--
-- Why this matters: the app only ever uses the public anon/publishable key
-- (never a service-role key), including for admin writes. That key is sent
-- to every browser, so Row Level Security is the ONLY thing stopping anyone
-- from calling the Supabase REST API directly (bypassing the Next.js app
-- entirely) to read/write/delete anything. These policies make sure:
--   - Products & price options are publicly readable, but only writable by
--     a logged-in user whose email is in `allowed_emails`.
--   - Orders/Order_items can be created by anyone (checkout must work for
--     guests), but can only be read, updated or deleted by an admin.
--   - `allowed_emails` never leaks its contents — a logged-in user can only
--     check whether THEIR OWN email is on the list, never see the whole list.

-- ─────────────────────────────────────────────────────────────────────────
-- 1. Enable RLS on every table (no-op if already enabled)
-- ─────────────────────────────────────────────────────────────────────────
alter table "Products" enable row level security;
alter table "Product_price_options" enable row level security;
alter table "Orders" enable row level security;
alter table "Order_items" enable row level security;
alter table "allowed_emails" enable row level security;

-- ─────────────────────────────────────────────────────────────────────────
-- 2. allowed_emails — self-check only, never a full listing
-- ─────────────────────────────────────────────────────────────────────────
drop policy if exists "self check own allowlist row" on "allowed_emails";
create policy "self check own allowlist row"
  on "allowed_emails"
  for select
  to authenticated
  using (email = auth.email());

-- No insert/update/delete policy is created for allowed_emails, which means
-- (with RLS enabled) NO client role can write to it at all — manage the
-- allow-list only from the Supabase Dashboard table editor.

-- ─────────────────────────────────────────────────────────────────────────
-- 3. Products — public read, admin-only write
-- ─────────────────────────────────────────────────────────────────────────
drop policy if exists "public read products" on "Products";
create policy "public read products"
  on "Products"
  for select
  to anon, authenticated
  using (true);

drop policy if exists "admin write products" on "Products";
create policy "admin write products"
  on "Products"
  for all
  to authenticated
  using (exists (select 1 from "allowed_emails" ae where ae.email = auth.email()))
  with check (exists (select 1 from "allowed_emails" ae where ae.email = auth.email()));

-- ─────────────────────────────────────────────────────────────────────────
-- 4. Product_price_options — public read, admin-only write
-- ─────────────────────────────────────────────────────────────────────────
drop policy if exists "public read price options" on "Product_price_options";
create policy "public read price options"
  on "Product_price_options"
  for select
  to anon, authenticated
  using (true);

drop policy if exists "admin write price options" on "Product_price_options";
create policy "admin write price options"
  on "Product_price_options"
  for all
  to authenticated
  using (exists (select 1 from "allowed_emails" ae where ae.email = auth.email()))
  with check (exists (select 1 from "allowed_emails" ae where ae.email = auth.email()));

-- ─────────────────────────────────────────────────────────────────────────
-- 5. Orders — anyone can place an order (insert-only); admin-only read/write
-- ─────────────────────────────────────────────────────────────────────────
drop policy if exists "public create orders" on "Orders";
create policy "public create orders"
  on "Orders"
  for insert
  to anon, authenticated
  with check (true);

drop policy if exists "admin read orders" on "Orders";
create policy "admin read orders"
  on "Orders"
  for select
  to authenticated
  using (exists (select 1 from "allowed_emails" ae where ae.email = auth.email()));

drop policy if exists "admin update orders" on "Orders";
create policy "admin update orders"
  on "Orders"
  for update
  to authenticated
  using (exists (select 1 from "allowed_emails" ae where ae.email = auth.email()))
  with check (exists (select 1 from "allowed_emails" ae where ae.email = auth.email()));

drop policy if exists "admin delete orders" on "Orders";
create policy "admin delete orders"
  on "Orders"
  for delete
  to authenticated
  using (exists (select 1 from "allowed_emails" ae where ae.email = auth.email()));

-- ─────────────────────────────────────────────────────────────────────────
-- 6. Order_items — same pattern as Orders
-- ─────────────────────────────────────────────────────────────────────────
drop policy if exists "public create order items" on "Order_items";
create policy "public create order items"
  on "Order_items"
  for insert
  to anon, authenticated
  with check (true);

drop policy if exists "admin read order items" on "Order_items";
create policy "admin read order items"
  on "Order_items"
  for select
  to authenticated
  using (exists (select 1 from "allowed_emails" ae where ae.email = auth.email()));

drop policy if exists "admin update order items" on "Order_items";
create policy "admin update order items"
  on "Order_items"
  for update
  to authenticated
  using (exists (select 1 from "allowed_emails" ae where ae.email = auth.email()))
  with check (exists (select 1 from "allowed_emails" ae where ae.email = auth.email()));

drop policy if exists "admin delete order items" on "Order_items";
create policy "admin delete order items"
  on "Order_items"
  for delete
  to authenticated
  using (exists (select 1 from "allowed_emails" ae where ae.email = auth.email()));

-- ─────────────────────────────────────────────────────────────────────────
-- 7. decrement_stock — called by anonymous checkout, so it must stay a
--    narrow SECURITY DEFINER function rather than needing a public UPDATE
--    policy on Product_price_options (which would let anyone edit prices).
--    This replacement also rejects zero/negative amounts and refuses to
--    oversell (won't drive stock below 0), closing a quantity-tampering gap.
-- ─────────────────────────────────────────────────────────────────────────
-- Drop every prior overload first — CREATE OR REPLACE only replaces a function
-- with an IDENTICAL parameter signature, so if the original was declared with
-- `integer` instead of `bigint` this would otherwise leave two overloads
-- behind and Postgres can't pick between them ("could not choose the best
-- candidate function").
drop function if exists public.decrement_stock(bigint, integer);
drop function if exists public.decrement_stock(integer, integer);

create or replace function public.decrement_stock(option_id bigint, amount integer)
returns void
language plpgsql
security definer
set search_path = public
as $$
begin
  if amount is null or amount <= 0 then
    raise exception 'amount must be a positive integer';
  end if;

  update "Product_price_options"
  set stock = stock - amount
  where id = option_id
    and stock >= amount;

  if not found then
    raise exception 'insufficient stock or invalid option_id';
  end if;
end;
$$;

revoke all on function public.decrement_stock(bigint, integer) from public;
grant execute on function public.decrement_stock(bigint, integer) to anon, authenticated;

-- ─────────────────────────────────────────────────────────────────────────
-- 8. Realtime — the storefront subscribes to stock changes on
--    Product_price_options so "remaining stock" updates live without a page
--    reload. Realtime is off by default per table; this turns it on.
--    (Respects the RLS policies above — anon can only see what the public
--    read policy already allows.)
-- ─────────────────────────────────────────────────────────────────────────
do $$
begin
  if not exists (
    select 1 from pg_publication_tables
    where pubname = 'supabase_realtime'
      and schemaname = 'public'
      and tablename = 'Product_price_options'
  ) then
    alter publication supabase_realtime add table "Product_price_options";
  end if;
end $$;
