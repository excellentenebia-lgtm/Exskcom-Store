-- Affiliate accounts, permanent per-product links and owner-managed community invitation.
alter table public.promoters add column if not exists user_id uuid references auth.users(id) on delete set null;
create unique index if not exists promoters_user_id_unique on public.promoters(user_id) where user_id is not null;
create unique index if not exists promoter_links_one_per_product_unique on public.promoter_links(promoter_id, product_id);
create policy "Promoters read own profile" on public.promoters for select to authenticated using ((select auth.uid()) = user_id);
grant select on public.promoters to authenticated;
create policy "Promoters read own links" on public.promoter_links for select to authenticated using (exists (select 1 from public.promoters p where p.id = promoter_id and p.user_id = (select auth.uid())));
create policy "Promoters create own product links" on public.promoter_links for insert to authenticated with check (exists (select 1 from public.promoters p where p.id = promoter_id and p.user_id = (select auth.uid()) and p.status = 'active') and exists (select 1 from public.products pr where pr.id = product_id and pr.status = 'published'));
grant select, insert on public.promoter_links to authenticated;
create policy "Promoters read own clicks" on public.promoter_clicks for select to authenticated using (exists (select 1 from public.promoter_links pl join public.promoters p on p.id = pl.promoter_id where pl.id = promoter_link_id and p.user_id = (select auth.uid())));
grant select on public.promoter_clicks to authenticated;
create policy "Promoters read own commissions" on public.promoter_commissions for select to authenticated using (exists (select 1 from public.promoters p where p.id = promoter_id and p.user_id = (select auth.uid())));
grant select on public.promoter_commissions to authenticated;
create table if not exists public.store_settings (id boolean primary key default true check (id = true), whatsapp_community_url text, updated_at timestamptz not null default now());
insert into public.store_settings (id) values (true) on conflict (id) do nothing;
alter table public.store_settings enable row level security;
create policy "Public can read community invitation setting" on public.store_settings for select to anon, authenticated using (true);
create policy "Owner manages store settings" on public.store_settings for all to authenticated using ((select public.is_store_owner())) with check ((select public.is_store_owner()));
grant select on public.store_settings to anon, authenticated;
grant insert, update on public.store_settings to authenticated;
create or replace function public.handle_affiliate_signup() returns trigger language plpgsql security definer set search_path = public, pg_temp as $$
declare affiliate_name text; claimed_id uuid;
begin
  if coalesce(new.raw_user_meta_data ->> 'account_type', '') = 'affiliate' then
    affiliate_name := coalesce(nullif(trim(new.raw_user_meta_data ->> 'full_name'), ''), split_part(new.email, '@', 1));
    update public.promoters set user_id = new.id, full_name = affiliate_name, updated_at = now()
    where id = (select p.id from public.promoters p where p.user_id is null and lower(p.contact_email) = lower(new.email) order by p.created_at asc limit 1)
    returning id into claimed_id;
    if claimed_id is null then insert into public.promoters (user_id, full_name, contact_email, status) values (new.id, affiliate_name, lower(new.email), 'active'); end if;
  end if;
  return new;
end; $$;
revoke all on function public.handle_affiliate_signup() from public, anon, authenticated;
drop trigger if exists on_auth_user_created_affiliate on auth.users;
create trigger on_auth_user_created_affiliate after insert on auth.users for each row execute function public.handle_affiliate_signup();
