create or replace function public.get_active_promoter_product_slug(p_code text)
returns text language sql stable security definer set search_path = ''
as $$
  select pr.slug
  from public.promoter_links pl
  join public.promoters p on p.id = pl.promoter_id
  join public.products pr on pr.id = pl.product_id
  join public.affiliate_memberships m on m.promoter_id = p.id
  where pl.code = upper(p_code) and pl.status = 'active' and p.status = 'active'
    and pr.status = 'published' and m.status = 'active' and m.expires_at > now()
  limit 1;
$$;
revoke all on function public.get_active_promoter_product_slug(text) from public;
grant execute on function public.get_active_promoter_product_slug(text) to anon, authenticated;
