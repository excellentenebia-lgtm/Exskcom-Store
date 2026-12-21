grant select on public.promoter_commissions to authenticated;
create or replace function public.claim_promoter_account()
returns boolean language plpgsql security definer set search_path = public, pg_temp as $$
declare claimed uuid;
begin
  if auth.uid() is null or coalesce(auth.jwt() ->> 'email', '') = '' then return false; end if;
  update public.promoters set user_id = auth.uid(), updated_at = now()
  where user_id is null and lower(contact_email) = lower(auth.jwt() ->> 'email')
  returning id into claimed;
  return claimed is not null;
end; $$;
revoke all on function public.claim_promoter_account() from public, anon;
grant execute on function public.claim_promoter_account() to authenticated;
