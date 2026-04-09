-- VSK Marketplace: replace item-level commissions with sales-based monthly settlements

create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1
    from public.profiles p
    where p.id = auth.uid() and p.role = 'ADMIN'
  );
$$;

revoke all on function public.is_admin() from public;
grant execute on function public.is_admin() to authenticated;

do $$
begin
  if not exists (
    select 1
    from pg_type t
    join pg_namespace n on n.oid = t.typnamespace
    where t.typname = 'settlement_status' and n.nspname = 'public'
  ) then
    create type public.settlement_status as enum ('PENDING', 'FINALIZED', 'PAID');
  end if;
end
$$;

create table if not exists public.sales_fee_rules (
  id uuid primary key default gen_random_uuid(),
  min_sales numeric(14,2) not null default 0,
  max_sales numeric(14,2),
  rate_percent numeric(5,2) not null,
  fixed_fee_per_order numeric(12,2) not null default 0,
  is_active boolean not null default true,
  effective_from date not null default current_date,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  check (min_sales >= 0),
  check (max_sales is null or max_sales >= min_sales),
  check (rate_percent >= 0 and rate_percent <= 100),
  check (fixed_fee_per_order >= 0)
);

create index if not exists sales_fee_rules_active_idx on public.sales_fee_rules(is_active);
create index if not exists sales_fee_rules_min_sales_idx on public.sales_fee_rules(min_sales);

create table if not exists public.partner_monthly_settlements (
  id uuid primary key default gen_random_uuid(),
  partner_id uuid not null references public.profiles(id) on delete cascade,
  period_month date not null,
  gross_sales numeric(14,2) not null default 0,
  refunds numeric(14,2) not null default 0,
  net_sales numeric(14,2) not null default 0,
  order_count integer not null default 0,
  rate_percent numeric(5,2) not null default 0,
  fixed_fee_per_order numeric(12,2) not null default 0,
  platform_fee numeric(14,2) not null default 0,
  partner_payout numeric(14,2) not null default 0,
  status public.settlement_status not null default 'PENDING',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (partner_id, period_month),
  check (gross_sales >= 0),
  check (refunds >= 0),
  check (net_sales >= 0),
  check (order_count >= 0),
  check (platform_fee >= 0),
  check (partner_payout >= 0)
);

create index if not exists partner_monthly_settlements_partner_idx on public.partner_monthly_settlements(partner_id);
create index if not exists partner_monthly_settlements_period_idx on public.partner_monthly_settlements(period_month desc);

drop trigger if exists sales_fee_rules_set_updated_at on public.sales_fee_rules;
create trigger sales_fee_rules_set_updated_at
before update on public.sales_fee_rules
for each row execute function public.set_updated_at();

drop trigger if exists partner_monthly_settlements_set_updated_at on public.partner_monthly_settlements;
create trigger partner_monthly_settlements_set_updated_at
before update on public.partner_monthly_settlements
for each row execute function public.set_updated_at();

alter table public.sales_fee_rules enable row level security;
alter table public.partner_monthly_settlements enable row level security;

drop policy if exists "Admins can read fee rules" on public.sales_fee_rules;
drop policy if exists "Admins can manage fee rules" on public.sales_fee_rules;
drop policy if exists "Admins can read all settlements" on public.partner_monthly_settlements;
drop policy if exists "Partners can read own settlements" on public.partner_monthly_settlements;
drop policy if exists "Admins can manage settlements" on public.partner_monthly_settlements;

create policy "Admins can read fee rules"
on public.sales_fee_rules
for select
to authenticated
using (public.is_admin());

create policy "Admins can manage fee rules"
on public.sales_fee_rules
for all
to authenticated
using (public.is_admin())
with check (public.is_admin());

create policy "Admins can read all settlements"
on public.partner_monthly_settlements
for select
to authenticated
using (public.is_admin());

create policy "Partners can read own settlements"
on public.partner_monthly_settlements
for select
to authenticated
using (auth.uid() = partner_id);

create policy "Admins can manage settlements"
on public.partner_monthly_settlements
for all
to authenticated
using (public.is_admin())
with check (public.is_admin());

grant usage on schema public to authenticated;
grant select, insert, update, delete on public.sales_fee_rules to authenticated;
grant select, insert, update, delete on public.partner_monthly_settlements to authenticated;

insert into public.sales_fee_rules (min_sales, max_sales, rate_percent, fixed_fee_per_order, is_active, effective_from)
values
  (0, 50000, 12.00, 0, true, current_date),
  (50000.01, 200000, 10.00, 0, true, current_date),
  (200000.01, null, 8.00, 0, true, current_date)
on conflict do nothing;

alter table public.order_items
  drop column if exists commission_rate,
  drop column if exists commission_amount,
  drop column if exists vendor_earnings;
