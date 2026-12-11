-- Admin console: site settings, contact inbox, discounts and custom products.
-- Safe to run more than once (idempotent).

-- ============ SITE SETTINGS ============
-- One row ('default') holding the store identity the admin edits from /admin.
create table if not exists public.store_settings (
  id text primary key default 'default' check (id = 'default'),
  store_name text,
  contact_email text,
  sales_email text,
  phone text,
  address text,
  hours text,
  announcement text,
  announcement_enabled boolean not null default false,
  tawk_property_id text,
  tawk_widget_id text,
  live_chat_enabled boolean not null default true,
  updated_at timestamptz not null default now()
);

grant select on public.store_settings to anon, authenticated;
grant insert, update, delete on public.store_settings to authenticated;

alter table public.store_settings enable row level security;

drop policy if exists "Public reads store settings" on public.store_settings;
create policy "Public reads store settings"
  on public.store_settings for select
  using (true);

drop policy if exists "Admins manage store settings" on public.store_settings;
create policy "Admins manage store settings"
  on public.store_settings for all to authenticated
  using (public.has_role(auth.uid(), 'admin'))
  with check (public.has_role(auth.uid(), 'admin'));

insert into public.store_settings (id) values ('default') on conflict (id) do nothing;

-- ============ CONTACT MESSAGES ============
-- Written by the public contact form, read and triaged from the admin inbox.
create table if not exists public.contact_messages (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  email text not null,
  phone text,
  subject text not null,
  message text not null,
  status text not null default 'new' check (status in ('new', 'read', 'archived')),
  created_at timestamptz not null default now()
);

grant insert on public.contact_messages to anon, authenticated;
grant select, update, delete on public.contact_messages to authenticated;

alter table public.contact_messages enable row level security;

drop policy if exists "Anyone can send a message" on public.contact_messages;
create policy "Anyone can send a message"
  on public.contact_messages for insert to anon, authenticated
  with check (true);

drop policy if exists "Admins read messages" on public.contact_messages;
create policy "Admins read messages"
  on public.contact_messages for select to authenticated
  using (public.has_role(auth.uid(), 'admin'));

drop policy if exists "Admins manage messages" on public.contact_messages;
create policy "Admins manage messages"
  on public.contact_messages for update to authenticated
  using (public.has_role(auth.uid(), 'admin'))
  with check (public.has_role(auth.uid(), 'admin'));

drop policy if exists "Admins delete messages" on public.contact_messages;
create policy "Admins delete messages"
  on public.contact_messages for delete to authenticated
  using (public.has_role(auth.uid(), 'admin'));

create index if not exists contact_messages_created_at_idx
  on public.contact_messages (created_at desc);

-- ============ DISCOUNTS ============
-- Promotions the admin creates; active ones flagged show_on_home render on the homepage.
create table if not exists public.store_discounts (
  id uuid primary key default gen_random_uuid(),
  code text not null unique,
  label text not null,
  kind text not null default 'percent' check (kind in ('percent', 'fixed')),
  value numeric(10, 2) not null check (value > 0),
  active boolean not null default true,
  show_on_home boolean not null default true,
  ends_at timestamptz,
  created_at timestamptz not null default now()
);

grant select on public.store_discounts to anon, authenticated;
grant insert, update, delete on public.store_discounts to authenticated;

alter table public.store_discounts enable row level security;

drop policy if exists "Public reads discounts" on public.store_discounts;
create policy "Public reads discounts"
  on public.store_discounts for select
  using (true);

drop policy if exists "Admins manage discounts" on public.store_discounts;
create policy "Admins manage discounts"
  on public.store_discounts for all to authenticated
  using (public.has_role(auth.uid(), 'admin'))
  with check (public.has_role(auth.uid(), 'admin'));

-- ============ CUSTOM PRODUCTS ============
-- Products the admin adds from /admin, shown alongside the built-in catalogue.
create table if not exists public.store_products (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  name text not null,
  brand text,
  category text not null default 'outboard-parts',
  price numeric(10, 2) not null check (price >= 0),
  stock integer not null default 0 check (stock >= 0),
  sku text,
  description text,
  image text,
  visible boolean not null default true,
  created_at timestamptz not null default now()
);

grant select on public.store_products to anon, authenticated;
grant insert, update, delete on public.store_products to authenticated;

alter table public.store_products enable row level security;

drop policy if exists "Public reads visible products" on public.store_products;
create policy "Public reads visible products"
  on public.store_products for select
  using (visible);

drop policy if exists "Admins read all products" on public.store_products;
create policy "Admins read all products"
  on public.store_products for select to authenticated
  using (public.has_role(auth.uid(), 'admin'));

drop policy if exists "Admins manage products" on public.store_products;
create policy "Admins manage products"
  on public.store_products for all to authenticated
  using (public.has_role(auth.uid(), 'admin'))
  with check (public.has_role(auth.uid(), 'admin'));
