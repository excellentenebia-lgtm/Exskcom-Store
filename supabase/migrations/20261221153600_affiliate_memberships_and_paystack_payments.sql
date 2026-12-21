create table if not exists public.affiliate_memberships (
  id uuid primary key default gen_random_uuid(),
  promoter_id uuid not null unique references public.promoters(id) on delete restrict,
  plan_key text not null default 'annual' check (plan_key in ('annual','ten_year')),
  status text not null default 'inactive' check (status in ('inactive','active','expired','cancelled')),
  years_paid integer not null default 0 check (years_paid >= 0),
  starts_at timestamptz,
  expires_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint affiliate_membership_dates_valid check (expires_at is null or starts_at is null or expires_at > starts_at)
);

create table if not exists public.affiliate_membership_payments (
  id uuid primary key default gen_random_uuid(),
  promoter_id uuid not null references public.promoters(id) on delete restrict,
  user_id uuid not null references auth.users(id) on delete restrict,
  plan_key text not null check (plan_key in ('annual','ten_year')),
  provider text not null default 'paystack' check (provider in ('paystack','flutterwave')),
  provider_reference text not null unique,
  amount_kobo bigint not null check (amount_kobo > 0),
  currency char(3) not null default 'NGN' check (currency = 'NGN'),
  status text not null default 'initiated' check (status in ('initiated','pending','successful','failed','abandoned')),
  verified_at timestamptz,
  provider_payload jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists affiliate_membership_payments_user_idx on public.affiliate_membership_payments(user_id, created_at desc);
create index if not exists affiliate_membership_payments_promoter_idx on public.affiliate_membership_payments(promoter_id, created_at desc);
alter table public.affiliate_memberships enable row level security;
alter table public.affiliate_membership_payments enable row level security;
grant select on public.affiliate_memberships, public.affiliate_membership_payments to authenticated;

create policy "Affiliates read own membership" on public.affiliate_memberships for select to authenticated
using (exists (select 1 from public.promoters p where p.id = promoter_id and p.user_id = (select auth.uid())) or (select public.is_store_owner()));
create policy "Affiliates read own membership payments" on public.affiliate_membership_payments for select to authenticated
using (user_id = (select auth.uid()) or (select public.is_store_owner()));

create or replace function public.get_my_affiliate_membership()
returns table (plan_key text, status text, years_paid integer, starts_at timestamptz, expires_at timestamptz, is_active boolean)
language sql stable security invoker set search_path = ''
as $$
  select m.plan_key, m.status, m.years_paid, m.starts_at, m.expires_at,
         (m.status = 'active' and m.expires_at > now()) as is_active
  from public.affiliate_memberships m
  join public.promoters p on p.id = m.promoter_id
  where p.user_id = (select auth.uid()) limit 1;
$$;
revoke all on function public.get_my_affiliate_membership() from public, anon;
grant execute on function public.get_my_affiliate_membership() to authenticated;

create or replace function public.apply_affiliate_membership_payment(p_payment_id uuid, p_reference text, p_amount_kobo bigint, p_provider_payload jsonb)
returns boolean language plpgsql security invoker set search_path = ''
as $$
declare
  v_payment public.affiliate_membership_payments%rowtype;
  v_years integer;
  v_expected bigint;
begin
  select * into v_payment from public.affiliate_membership_payments
  where id = p_payment_id and provider_reference = p_reference for update;
  if not found then return false; end if;
  if v_payment.status = 'successful' and v_payment.verified_at is not null then return true; end if;
  if v_payment.status not in ('initiated','pending') then return false; end if;
  select coalesce(m.years_paid, 0) into v_years
  from public.promoters p left join public.affiliate_memberships m on m.promoter_id = p.id
  where p.id = v_payment.promoter_id and p.user_id = v_payment.user_id;
  if not found then return false; end if;
  v_expected := case when v_payment.plan_key = 'ten_year' then 3000000 when v_years = 0 then 250000 else 500000 end;
  if p_amount_kobo <> v_expected or v_payment.amount_kobo <> v_expected then return false; end if;
  update public.affiliate_membership_payments set status='successful', verified_at=now(), provider_payload=p_provider_payload, updated_at=now()
  where id=p_payment_id;
  insert into public.affiliate_memberships(promoter_id,plan_key,status,years_paid,starts_at,expires_at,updated_at)
  values (v_payment.promoter_id,v_payment.plan_key,'active',case when v_payment.plan_key='ten_year' then 10 else 1 end,now(),
    now()+case when v_payment.plan_key='ten_year' then interval '10 years' else interval '1 year' end,now())
  on conflict(promoter_id) do update set
    plan_key=excluded.plan_key,status='active',
    years_paid=public.affiliate_memberships.years_paid+excluded.years_paid,
    starts_at=case when public.affiliate_memberships.expires_at>now() then public.affiliate_memberships.starts_at else now() end,
    expires_at=greatest(coalesce(public.affiliate_memberships.expires_at,now()),now())+
      case when excluded.plan_key='ten_year' then interval '10 years' else interval '1 year' end,
    updated_at=now();
  return true;
end;
$$;
revoke all on function public.apply_affiliate_membership_payment(uuid,text,bigint,jsonb) from public, anon, authenticated;
grant execute on function public.apply_affiliate_membership_payment(uuid,text,bigint,jsonb) to service_role;
