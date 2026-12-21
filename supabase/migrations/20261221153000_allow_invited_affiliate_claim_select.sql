drop policy if exists "Promoters can view matching invitation" on public.promoters;
create policy "Promoters can view matching invitation" on public.promoters
  for select to authenticated
  using (user_id is null and lower(contact_email) = lower(auth.jwt() ->> 'email'));
