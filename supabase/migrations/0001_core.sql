-- Exskcom Store core schema
-- Run this migration in the Supabase SQL Editor or through the Supabase CLI.
-- All commerce writes are server-controlled; customer clients receive read-only access to published catalogue data.

create extension if not exists pgcrypto;

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text not null default '',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.user_roles (
  user_id uuid not null references auth.users(id) on delete cascade,
  role text not null check (role in ('owner', 'sub_admin', 'affiliate', 'customer')),
  created_at timestamptz not null default now(),
  primary key (user_id, role)
);

create table if not exists public.categories (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  slug text not null unique,
  description text,
  is_active boolean not null default true,
  sort_order integer not null default 0,
  created_at timestamptz not null default now()
);

create table if not exists public.products (
  id uuid primary key default gen_random_uuid(),
  category_id uuid references public.categories(id) on delete set null,
  name text not null,
  slug text not null unique,
  short_description text,
  description text,
  cover_image_path text,
  file_storage_path text,
  file_type text,
  old_price_kobo bigint check (old_price_kobo is null or old_price_kobo >= 0),
  current_price_kobo bigint not null check (current_price_kobo >= 0),
  affiliate_commission_bps integer not null default 0 check (affiliate_commission_bps between 0 and 10000),
  status text not null default 'draft' check (status in ('draft', 'scheduled', 'published', 'archived')),
  scheduled_publish_at timestamptz,
  published_at timestamptz,
  created_by uuid references auth.users(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists products_public_listing_idx
  on public.products (status, published_at desc, created_at desc);
create index if not exists products_category_idx on public.products (category_id);
create index if not exists products_price_idx on public.products (current_price_kobo);
create index if not exists products_name_search_idx on public.products using gin (to_tsvector('simple', coalesce(name, '') || ' ' || coalesce(short_description, '')));

create table if not exists public.orders (
  id uuid primary key default gen_random_uuid(),
  customer_id uuid not null references auth.users(id) on delete restrict,
  order_number text not null unique,
  currency char(3) not null default 'NGN',
  subtotal_kobo bigint not null check (subtotal_kobo >= 0),
  discount_kobo bigint not null default 0 check (discount_kobo >= 0),
  total_kobo bigint not null check (total_kobo >= 0),
  status text not null default 'pending' check (status in ('pending', 'paid', 'failed', 'refunded', 'partially_refunded', 'cancelled')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists orders_customer_created_idx on public.orders (customer_id, created_at desc);

create table if not exists public.order_items (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.orders(id) on delete restrict,
  product_id uuid not null references public.products(id) on delete restrict,
  product_name_snapshot text not null,
  unit_price_kobo bigint not null check (unit_price_kobo >= 0),
  quantity integer not null default 1 check (quantity > 0),
  commission_bps_snapshot integer not null default 0 check (commission_bps_snapshot between 0 and 10000),
  created_at timestamptz not null default now()
);

create index if not exists order_items_order_idx on public.order_items (order_id);

create table if not exists public.payments (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.orders(id) on delete restrict,
  provider text not null default 'paystack',
  provider_reference text not null unique,
  amount_kobo bigint not null check (amount_kobo >= 0),
  currency char(3) not null default 'NGN',
  status text not null default 'initiated' check (status in ('initiated', 'pending', 'successful', 'failed', 'reversed', 'refunded')),
  verified_at timestamptz,
  provider_payload jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists payments_order_idx on public.payments (order_id);

create or replace function public.is_store_owner()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.user_roles
    where user_id = (select auth.uid()) and role = 'owner'
  );
$$;

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.profiles (id, full_name)
  values (new.id, coalesce(new.raw_user_meta_data ->> 'full_name', ''))
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();

alter table public.profiles enable row level security;
alter table public.user_roles enable row level security;
alter table public.categories enable row level security;
alter table public.products enable row level security;
alter table public.orders enable row level security;
alter table public.order_items enable row level security;
alter table public.payments enable row level security;

create policy "Customers read own profile"
  on public.profiles for select to authenticated
  using (id = (select auth.uid()) or public.is_store_owner());
create policy "Customers update own profile"
  on public.profiles for update to authenticated
  using (id = (select auth.uid()) and not public.is_store_owner())
  with check (id = (select auth.uid()) and not public.is_store_owner());

create policy "Users read own roles"
  on public.user_roles for select to authenticated
  using (user_id = (select auth.uid()) or public.is_store_owner());

create policy "Public read active categories"
  on public.categories for select to anon, authenticated
  using (is_active = true or public.is_store_owner());

create policy "Public read published products"
  on public.products for select to anon, authenticated
  using (
    (status = 'published' and (published_at is null or published_at <= now()))
    or public.is_store_owner()
  );

create policy "Customers read own orders"
  on public.orders for select to authenticated
  using (customer_id = (select auth.uid()) or public.is_store_owner());

create policy "Customers read own order items"
  on public.order_items for select to authenticated
  using (
    exists (
      select 1 from public.orders o
      where o.id = order_id
        and (o.customer_id = (select auth.uid()) or public.is_store_owner())
    )
  );

create policy "Customers read own payments"
  on public.payments for select to authenticated
  using (
    exists (
      select 1 from public.orders o
      where o.id = order_id
        and (o.customer_id = (select auth.uid()) or public.is_store_owner())
    )
  );

-- Intentionally no client-side INSERT/UPDATE/DELETE policies for commerce tables.
-- Orders, payment state, products, commissions, refunds and financial records must be
-- changed by trusted server routes using validated inputs and server-only credentials.
