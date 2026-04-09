-- VSK Marketplace: admin management entities for single-source model
-- Adds writable category + commission tables for admin workflows.

create table if not exists public.admin_categories (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  name text not null,
  type public.listing_type not null,
  icon text,
  description text,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.admin_commissions (
  id uuid primary key default gen_random_uuid(),
  category_slug text not null references public.admin_categories(slug) on delete cascade,
  percentage numeric(5,2) not null check (percentage >= 0 and percentage <= 100),
  effective_date date not null default current_date,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique(category_slug, effective_date)
);

create index if not exists admin_categories_type_idx on public.admin_categories(type);
create index if not exists admin_categories_active_idx on public.admin_categories(is_active);
create index if not exists admin_commissions_category_slug_idx on public.admin_commissions(category_slug);
create index if not exists admin_commissions_effective_date_idx on public.admin_commissions(effective_date desc);

create trigger admin_categories_set_updated_at
before update on public.admin_categories
for each row execute function public.set_updated_at();

create trigger admin_commissions_set_updated_at
before update on public.admin_commissions
for each row execute function public.set_updated_at();

alter table public.admin_categories enable row level security;
alter table public.admin_commissions enable row level security;

-- Public catalog readers can view active category/commission metadata.
create policy "Public can read admin categories"
on public.admin_categories
for select
using (is_active = true);

create policy "Public can read admin commissions"
on public.admin_commissions
for select
using (is_active = true);

-- Only admins can manage category/commission definitions.
create policy "Admins can manage admin categories"
on public.admin_categories
for all
to authenticated
using (
  exists (
    select 1 from public.profiles p
    where p.id = auth.uid() and p.role = 'ADMIN'
  )
)
with check (
  exists (
    select 1 from public.profiles p
    where p.id = auth.uid() and p.role = 'ADMIN'
  )
);

create policy "Admins can manage admin commissions"
on public.admin_commissions
for all
to authenticated
using (
  exists (
    select 1 from public.profiles p
    where p.id = auth.uid() and p.role = 'ADMIN'
  )
)
with check (
  exists (
    select 1 from public.profiles p
    where p.id = auth.uid() and p.role = 'ADMIN'
  )
);

-- Seed categories from live listings if not already present.
insert into public.admin_categories (slug, name, type, is_active)
select distinct
  l.category_slug,
  coalesce(l.category_name, initcap(replace(l.category_slug, '-', ' '))),
  l.type,
  true
from public.listings l
where l.category_slug is not null
on conflict (slug) do update
set
  name = excluded.name,
  type = excluded.type,
  is_active = true;

-- Seed default commissions if none exists for a category.
insert into public.admin_commissions (category_slug, percentage, effective_date, is_active)
select
  c.slug,
  case
    when c.type = 'SERVICE' then 15
    else 12
  end,
  current_date,
  true
from public.admin_categories c
where not exists (
  select 1
  from public.admin_commissions ac
  where ac.category_slug = c.slug
);

-- Rebuild views to read from admin metadata + listings.
create or replace view public.v_catalog_categories
with (security_invoker = false)
as
select
  c.slug as id,
  c.name,
  c.slug,
  c.type::text as type,
  c.icon,
  c.description,
  '{}'::jsonb as attributes,
  c.is_active as active,
  coalesce(stats.item_count, 0)::integer as item_count,
  c.created_at
from public.admin_categories c
left join (
  select
    l.category_slug,
    count(*) as item_count
  from public.listings l
  where l.status = 'active'
  group by l.category_slug
) stats on stats.category_slug = c.slug
where c.is_active = true;

create or replace view public.v_catalog_commission_rates
with (security_invoker = false)
as
select
  ac.id::text as id,
  ac.category_slug as category_id,
  c.name as category_name,
  ac.percentage,
  ac.effective_date
from public.admin_commissions ac
join public.admin_categories c on c.slug = ac.category_slug
where ac.is_active = true
  and c.is_active = true;

grant select on public.v_catalog_categories to anon, authenticated;
grant select on public.v_catalog_commission_rates to anon, authenticated;
