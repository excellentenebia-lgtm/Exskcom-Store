alter table public.orders
  add column if not exists base_currency char(3) not null default 'NGN',
  add column if not exists base_total_kobo bigint,
  add column if not exists exchange_rate numeric(20,10),
  add column if not exists exchange_rate_date date;
update public.orders set base_total_kobo = total_kobo where base_total_kobo is null and currency = 'NGN';
alter table public.order_items
  add column if not exists base_unit_price_kobo bigint,
  add column if not exists exchange_rate numeric(20,10);
update public.order_items set base_unit_price_kobo = unit_price_kobo where base_unit_price_kobo is null;
alter table public.payments
  add column if not exists base_amount_kobo bigint,
  add column if not exists exchange_rate numeric(20,10),
  add column if not exists exchange_rate_date date;
update public.payments set base_amount_kobo = amount_kobo where base_amount_kobo is null and currency = 'NGN';
