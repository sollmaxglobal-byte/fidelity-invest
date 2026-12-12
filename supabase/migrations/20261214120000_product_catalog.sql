-- Full product catalogue for the admin dashboard.
-- Every product type (outboard motor, complete boat, outboard part, boat part,
-- sterndrive/inboard part) is stored in store_products with its type-specific
-- details, photo gallery, sale pricing, shipping and SEO settings.
-- Additive and idempotent: safe to run more than once.

alter table public.store_products
  add column if not exists product_type text not null default 'outboard-part',
  add column if not exists condition text,
  add column if not exists model text,
  add column if not exists part_number text,
  add column if not exists oem_number text,
  add column if not exists replacement_numbers text,
  add column if not exists sale_price numeric(10, 2),
  add column if not exists sale_starts_at timestamptz,
  add column if not exists sale_ends_at timestamptz,
  add column if not exists images jsonb not null default '[]'::jsonb,
  add column if not exists details jsonb not null default '{}'::jsonb,
  add column if not exists shipping jsonb not null default '{}'::jsonb,
  add column if not exists cta text not null default 'add-to-cart',
  add column if not exists status text not null default 'published',
  add column if not exists keep_sold_visible boolean not null default true,
  add column if not exists seo_title text,
  add column if not exists seo_description text,
  add column if not exists previous_slugs text[] not null default '{}',
  add column if not exists related_slugs text[] not null default '{}',
  add column if not exists top_seller boolean not null default false,
  add column if not exists used_inventory boolean not null default false,
  add column if not exists sort_order integer not null default 0,
  add column if not exists updated_at timestamptz not null default now();

-- Keep the legacy `visible` flag in step with the new status so the public
-- read policy (using (visible)) keeps working exactly as before.
update public.store_products
set status = case when visible then 'published' else 'draft' end
where status = 'published' and visible = false;

update public.store_products
set visible = (status = 'published')
where visible is distinct from (status = 'published');

-- Existing single-image rows become a one-photo gallery.
update public.store_products
set images = jsonb_build_array(jsonb_build_object('url', image, 'alt', name))
where images = '[]'::jsonb and image is not null and image <> '';

do $$
begin
  alter table public.store_products
    add constraint store_products_product_type_check
    check (product_type in ('outboard-motor', 'boat', 'outboard-part', 'boat-part', 'sterndrive-part'));
exception when duplicate_object then null;
end $$;

do $$
begin
  alter table public.store_products
    add constraint store_products_status_check
    check (status in ('draft', 'published', 'archived'));
exception when duplicate_object then null;
end $$;

do $$
begin
  alter table public.store_products
    add constraint store_products_cta_check
    check (cta in ('add-to-cart', 'quote'));
exception when duplicate_object then null;
end $$;

create index if not exists store_products_status_idx
  on public.store_products (status, product_type);
create index if not exists store_products_category_idx
  on public.store_products (category, subcategory);
create index if not exists store_products_sku_idx
  on public.store_products (lower(sku));
create index if not exists store_products_part_number_idx
  on public.store_products (lower(part_number));

-- Old slugs redirect to the product they used to point at.
create table if not exists public.store_product_redirects (
  slug text primary key,
  product_id uuid not null references public.store_products(id) on delete cascade,
  created_at timestamptz not null default now()
);

grant select on public.store_product_redirects to anon, authenticated;
grant insert, update, delete on public.store_product_redirects to authenticated;

alter table public.store_product_redirects enable row level security;

drop policy if exists "Public reads product redirects" on public.store_product_redirects;
create policy "Public reads product redirects"
  on public.store_product_redirects for select
  using (true);

drop policy if exists "Admins manage product redirects" on public.store_product_redirects;
create policy "Admins manage product redirects"
  on public.store_product_redirects for all to authenticated
  using (public.has_role(auth.uid(), 'admin'))
  with check (public.has_role(auth.uid(), 'admin'));

create index if not exists store_product_redirects_product_idx
  on public.store_product_redirects (product_id);

-- Photo uploads for the admin product editor.
insert into storage.buckets (id, name, public)
values ('product-images', 'product-images', true)
on conflict (id) do update set public = true;

drop policy if exists "Product images are publicly readable" on storage.objects;
create policy "Product images are publicly readable"
  on storage.objects for select
  using (bucket_id = 'product-images');

drop policy if exists "Admins upload product images" on storage.objects;
create policy "Admins upload product images"
  on storage.objects for insert to authenticated
  with check (bucket_id = 'product-images' and public.has_role(auth.uid(), 'admin'));

drop policy if exists "Admins update product images" on storage.objects;
create policy "Admins update product images"
  on storage.objects for update to authenticated
  using (bucket_id = 'product-images' and public.has_role(auth.uid(), 'admin'))
  with check (bucket_id = 'product-images' and public.has_role(auth.uid(), 'admin'));

drop policy if exists "Admins delete product images" on storage.objects;
create policy "Admins delete product images"
  on storage.objects for delete to authenticated
  using (bucket_id = 'product-images' and public.has_role(auth.uid(), 'admin'));
