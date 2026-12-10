-- Store admin: product overrides + checkout payment gateways.
-- Safe to run more than once (idempotent).
--
-- Apply with: supabase db push   (or paste this file into the Supabase SQL editor)

-- ============ PRODUCT OVERRIDES ============
-- The catalogue itself is static data in the app; this table stores the prices,
-- stock levels and visibility an administrator changes from /admin.
create table if not exists public.store_product_overrides (
  product_id text primary key,
  kind text not null default 'part' check (kind in ('part', 'engine', 'boat')),
  price numeric(10, 2) check (price is null or price >= 0),
  stock integer check (stock is null or stock >= 0),
  hidden boolean not null default false,
  updated_at timestamptz not null default now(),
  updated_by uuid references auth.users (id) on delete set null
);

grant select on public.store_product_overrides to anon, authenticated;
grant insert, update, delete on public.store_product_overrides to authenticated;

alter table public.store_product_overrides enable row level security;

drop policy if exists "Public reads product overrides" on public.store_product_overrides;
create policy "Public reads product overrides"
  on public.store_product_overrides for select
  using (true);

drop policy if exists "Admins manage product overrides" on public.store_product_overrides;
create policy "Admins manage product overrides"
  on public.store_product_overrides for all to authenticated
  using (public.has_role(auth.uid(), 'admin'))
  with check (public.has_role(auth.uid(), 'admin'));

-- ============ PAYMENT GATEWAYS ============
-- Manual gateways (bank transfer, cash app, …) and automatic ones (the crypto
-- gateway) shown on the checkout page. Only enabled rows are offered to buyers.
create table if not exists public.store_payment_gateways (
  id text primary key,
  label text not null,
  region text not null default 'Both' check (region in ('USA', 'AU', 'Both')),
  note text,
  kind text not null default 'manual' check (kind in ('manual', 'automatic')),
  enabled boolean not null default true,
  details text,
  sort_order integer not null default 0,
  updated_at timestamptz not null default now()
);

grant select on public.store_payment_gateways to anon, authenticated;
grant insert, update, delete on public.store_payment_gateways to authenticated;

alter table public.store_payment_gateways enable row level security;

drop policy if exists "Public reads payment gateways" on public.store_payment_gateways;
create policy "Public reads payment gateways"
  on public.store_payment_gateways for select
  using (true);

drop policy if exists "Admins manage payment gateways" on public.store_payment_gateways;
create policy "Admins manage payment gateways"
  on public.store_payment_gateways for all to authenticated
  using (public.has_role(auth.uid(), 'admin'))
  with check (public.has_role(auth.uid(), 'admin'));

insert into public.store_payment_gateways (id, label, region, note, kind, enabled, sort_order)
values
  ('cash-app', 'Cash App', 'USA', 'Payment details will be available upon request.', 'manual', true, 1),
  ('card', 'Credit or Debit Card', 'Both', 'Payment details will be available upon request.', 'manual', true, 2),
  ('crypto', 'Cryptocurrency', 'Both', 'Pay in BTC, ETH, SOL or USDT — the invoice locks the rate for 30 minutes.', 'automatic', true, 3),
  ('apple-pay', 'Apple Pay', 'Both', 'Payment details will be available upon request.', 'manual', true, 4),
  ('google-pay', 'Google Pay', 'Both', 'Payment details will be available upon request.', 'manual', true, 5),
  ('zelle', 'Zelle', 'USA', 'Payment details will be available upon request.', 'manual', true, 6),
  ('chime', 'Chime', 'USA', 'Payment details will be available upon request.', 'manual', true, 7),
  ('bank-transfer', 'Bank Transfer', 'Both', 'Payment details will be available upon request.', 'manual', true, 8),
  ('revolut', 'Revolut', 'Both', 'Payment details will be available upon request.', 'manual', true, 9),
  ('wise', 'Wise', 'Both', 'Payment details will be available upon request.', 'manual', true, 10),
  ('australian-bsb', 'Australian BSB', 'AU', 'Payment details will be available upon request.', 'manual', true, 11)
on conflict (id) do nothing;

-- ============ ADMIN ACCESS ============
-- The panel is limited to accounts holding the admin role. Grant it to the
-- address you sign in with (run once, replace the email):
--
--   insert into public.user_roles (user_id, role)
--   select id, 'admin' from auth.users where email = 'you@example.com'
--   on conflict (user_id, role) do nothing;
