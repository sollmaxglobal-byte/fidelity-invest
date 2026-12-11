-- Sub-category for products added from /admin → New products.
-- Nullable: existing rows and products that only belong to a top-level category stay valid.
alter table public.store_products
  add column if not exists subcategory text;
