create table if not exists public.promoters (
  id uuid primary key default gen_random_uuid(),
  full_name text not null,
  contact_email text,
  contact_phone text,
  notes text,
  status text not null default 'active' check (status in ('active','paused','archived')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create table if not exists public.promoter_links (
  id uuid primary key default gen_random_uuid(),
  promoter_id uuid not null references public.promoters(id) on delete restrict,
  product_id uuid not null references public.products(id) on delete restrict,
  code text not null unique,
  status text not null default 'active' check (status in ('active','paused','archived')),
  created_at timestamptz not null default now()
);
create table if not exists public.promoter_clicks (
  id uuid primary key default gen_random_uuid(),
  promoter_link_id uuid not null references public.promoter_links(id) on delete restrict,
  clicked_at timestamptz not null default now(),
  visitor_token_hash text,
  referrer_host text,
  country_code char(2)
);
alter table public.order_items
  add column if not exists promoter_id uuid references public.promoters(id) on delete set null,
  add column if not exists promoter_link_id uuid references public.promoter_links(id) on delete set null;
create table if not exists public.promoter_commissions (
  id uuid primary key default gen_random_uuid(),
  promoter_id uuid not null references public.promoters(id) on delete restrict,
  promoter_link_id uuid not null references public.promoter_links(id) on delete restrict,
  order_item_id uuid not null unique references public.order_items(id) on delete restrict,
  amount_kobo bigint not null check (amount_kobo >= 0),
  currency char(3) not null default 'NGN',
  status text not null default 'pending' check (status in ('pending','approved','paid','void')),
  created_at timestamptz not null default now(),
  approved_at timestamptz,
  paid_at timestamptz
);
create index if not exists promoter_links_promoter_idx on public.promoter_links(promoter_id);
create index if not exists promoter_links_product_idx on public.promoter_links(product_id);
create index if not exists promoter_clicks_link_date_idx on public.promoter_clicks(promoter_link_id, clicked_at desc);
create index if not exists promoter_commissions_promoter_status_idx on public.promoter_commissions(promoter_id, status);
create index if not exists order_items_promoter_idx on public.order_items(promoter_id);
alter table public.promoters enable row level security;
alter table public.promoter_links enable row level security;
alter table public.promoter_clicks enable row level security;
alter table public.promoter_commissions enable row level security;
create policy "Owner manages promoters" on public.promoters for all to authenticated using ((select public.is_store_owner())) with check ((select public.is_store_owner()));
create policy "Owner manages promoter links" on public.promoter_links for all to authenticated using ((select public.is_store_owner())) with check ((select public.is_store_owner()));
create policy "Owner manages promoter clicks" on public.promoter_clicks for all to authenticated using ((select public.is_store_owner())) with check ((select public.is_store_owner()));
create policy "Owner manages promoter commissions" on public.promoter_commissions for all to authenticated using ((select public.is_store_owner())) with check ((select public.is_store_owner()));
create or replace function public.record_promoter_click(p_code text, p_country_code text default null)
returns text language plpgsql security definer set search_path = '' as $$
declare v_slug text; v_link_id uuid;
begin
  if p_code is null or length(p_code) < 4 or length(p_code) > 32 then return null; end if;
  select l.id, p.slug into v_link_id, v_slug
  from public.promoter_links l
  join public.promoters pr on pr.id = l.promoter_id and pr.status = 'active'
  join public.products p on p.id = l.product_id and p.status = 'published'
  where l.code = p_code and l.status = 'active' limit 1;
  if v_link_id is null then return null; end if;
  insert into public.promoter_clicks(promoter_link_id, country_code)
  values (v_link_id, case when p_country_code ~ '^[A-Z]{2}$' then p_country_code else null end);
  return v_slug;
end;
$$;
revoke all on function public.record_promoter_click(text, text) from public;
grant execute on function public.record_promoter_click(text, text) to anon, authenticated;
