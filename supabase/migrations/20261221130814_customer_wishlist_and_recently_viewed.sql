-- Customer wishlist and recently viewed products.
-- Both tables are private to the signed-in customer through row-level security.

create table if not exists public.customer_wishlist (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  product_id uuid not null references public.products(id) on delete cascade,
  created_at timestamptz not null default now(),
  unique (user_id, product_id)
);
create index if not exists customer_wishlist_user_created_idx
  on public.customer_wishlist (user_id, created_at desc);
alter table public.customer_wishlist enable row level security;
create policy "Customers read own wishlist" on public.customer_wishlist
  for select to authenticated using ((select auth.uid()) = user_id);
create policy "Customers add to own wishlist" on public.customer_wishlist
  for insert to authenticated with check ((select auth.uid()) = user_id);
create policy "Customers remove from own wishlist" on public.customer_wishlist
  for delete to authenticated using ((select auth.uid()) = user_id);
grant select, insert, delete on public.customer_wishlist to authenticated;

create table if not exists public.recently_viewed_products (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  product_id uuid not null references public.products(id) on delete cascade,
  viewed_at timestamptz not null default now(),
  unique (user_id, product_id)
);
create index if not exists recently_viewed_products_user_viewed_idx
  on public.recently_viewed_products (user_id, viewed_at desc);
alter table public.recently_viewed_products enable row level security;
create policy "Customers read own recently viewed products" on public.recently_viewed_products
  for select to authenticated using ((select auth.uid()) = user_id);
create policy "Customers add own recently viewed products" on public.recently_viewed_products
  for insert to authenticated with check ((select auth.uid()) = user_id);
create policy "Customers update own recently viewed products" on public.recently_viewed_products
  for update to authenticated using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);
grant select, insert, update on public.recently_viewed_products to authenticated;
