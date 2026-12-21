# Exskcom Store — First owner activation

The store intentionally has no public admin registration or client-side role assignment.

## 1. Create the owner's normal account

After the site is deployed and Supabase Auth redirect URLs are configured, register the owner's account through the normal /register page and verify the email if email confirmation is enabled.

## 2. Grant the first owner role once

In the Supabase Dashboard, open the Exskcom Store project → SQL Editor. Run the statement below after replacing the email with the exact verified owner email:

~~~sql
insert into public.user_roles (user_id, role)
select id, 'owner'
from auth.users
where lower(email) = lower('REPLACE-WITH-OWNER-EMAIL')
  and email_confirmed_at is not null
on conflict (user_id, role) do nothing;
~~~

Confirm exactly one owner row was created:

~~~sql
select u.email, r.role
from public.user_roles r
join auth.users u on u.id = r.user_id
where r.role = 'owner';
~~~

Do not run this with an unverified email. Do not expose this SQL in a public page, browser action, or client bundle. Only a trusted project owner should execute it in the Supabase SQL Editor.

## 3. Sign in

Open /login, sign in with the verified owner account, then open /admin. The server checks the authenticated user's owner role through a restricted database function. A normal customer cannot access the owner dashboard or product-management actions.

## Security notes

- Never add a public owner signup route.
- Never grant user_roles insert/update/delete privileges to anon or authenticated.
- Never put the Supabase service-role key in NEXT_PUBLIC_* variables or browser code.
- Keep Paystack secret keys and any server-only Supabase key in the hosting provider's encrypted environment settings.
- Revoke the owner role from Supabase SQL Editor if the account is compromised.
