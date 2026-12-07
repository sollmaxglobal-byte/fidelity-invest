-- Payment method chosen at checkout: card, WhatsApp order or email order.
alter table public.orders
  add column if not exists payment_method text not null default 'card';
