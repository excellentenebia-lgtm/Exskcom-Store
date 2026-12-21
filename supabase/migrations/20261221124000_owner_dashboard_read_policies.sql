-- Allow the verified store owner to view operational records in the owner dashboard.
-- Existing customer self-read policies remain unchanged.
create policy "Owner reads all customer profiles"
on public.profiles for select to authenticated
using ((select public.is_store_owner()));

create policy "Owner reads all orders"
on public.orders for select to authenticated
using ((select public.is_store_owner()));

create policy "Owner reads all order items"
on public.order_items for select to authenticated
using ((select public.is_store_owner()));

create policy "Owner reads all payments"
on public.payments for select to authenticated
using ((select public.is_store_owner()));
