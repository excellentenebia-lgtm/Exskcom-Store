-- Replace the claim RPC with a column-scoped, email-matched RLS update.
drop function if exists public.claim_promoter_account();
drop policy if exists "Promoters claim own invited profile" on public.promoters;
revoke update on public.promoters from authenticated;
grant update (user_id) on public.promoters to authenticated;
create policy "Promoters claim own invited profile" on public.promoters
  for update to authenticated
  using (user_id is null and lower(contact_email) = lower(auth.jwt() ->> 'email'))
  with check (user_id = (select auth.uid()) and lower(contact_email) = lower(auth.jwt() ->> 'email'));
