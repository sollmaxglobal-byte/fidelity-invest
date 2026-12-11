-- Per-warehouse contact details edited from the admin panel.
-- The storefront header, footer, contact and about pages read these to
-- override the built-in Australia and United States warehouse details.
alter table public.store_settings
  add column if not exists address_au text,
  add column if not exists phone_au text,
  add column if not exists whatsapp_au text,
  add column if not exists address_us text,
  add column if not exists phone_us text,
  add column if not exists whatsapp_us text;
