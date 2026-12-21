drop policy if exists "Promoters create own product links" on public.promoter_links;
create policy "Promoters create own product links with active membership"
on public.promoter_links for insert to authenticated
with check (
  exists (
    select 1 from public.promoters p
    join public.affiliate_memberships m on m.promoter_id = p.id
    where p.id = promoter_id and p.user_id = (select auth.uid())
      and p.status = 'active' and m.status = 'active' and m.expires_at > now()
  )
  and exists (select 1 from public.products pr where pr.id = product_id and pr.status = 'published')
);
