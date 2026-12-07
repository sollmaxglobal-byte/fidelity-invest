-- Product requests submitted from /product-request and reviewed in /admin.
create table if not exists public.product_requests (
  id uuid primary key default gen_random_uuid(),
  reference text not null unique,
  name text not null check (char_length(name) between 1 and 120),
  email text not null check (char_length(email) between 3 and 200),
  phone text check (char_length(phone) <= 40),
  warehouse text not null check (warehouse in ('au', 'us')),
  product text not null check (char_length(product) between 1 and 200),
  part_number text check (char_length(part_number) <= 80),
  quantity text check (char_length(quantity) <= 20),
  details text check (char_length(details) <= 2000),
  status text not null default 'new' check (status in ('new', 'contacted', 'quoted', 'closed')),
  created_at timestamptz not null default now()
);

grant insert on public.product_requests to anon, authenticated;
grant select, update on public.product_requests to authenticated;
grant all on public.product_requests to service_role;

alter table public.product_requests enable row level security;

-- Visitors can submit a request but cannot read any back.
create policy "Anyone can submit a product request"
  on public.product_requests for insert to anon, authenticated
  with check (true);

create policy "Admins read product requests"
  on public.product_requests for select to authenticated
  using (public.has_role(auth.uid(), 'admin'::public.app_role));

create policy "Admins update product requests"
  on public.product_requests for update to authenticated
  using (public.has_role(auth.uid(), 'admin'::public.app_role))
  with check (public.has_role(auth.uid(), 'admin'::public.app_role));

create index if not exists product_requests_created_at_idx
  on public.product_requests (created_at desc);
