-- Crypto gateway credentials the admin edits from /admin → Gateways.
-- Read and written only by the server with the service-role key: no client grants,
-- so the NOWPayments API key is never exposed to browsers.
-- Safe to run more than once (idempotent).

create table if not exists public.store_crypto_settings (
  id text primary key default 'default' check (id = 'default'),
  nowpayments_api_key text,
  nowpayments_ipn_secret text,
  updated_at timestamptz not null default now()
);

alter table public.store_crypto_settings enable row level security;

-- Default privileges grant anon/authenticated access on new tables; take it away.
revoke all on public.store_crypto_settings from anon, authenticated;

insert into public.store_crypto_settings (id) values ('default') on conflict (id) do nothing;
