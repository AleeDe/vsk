-- VSK Marketplace: remove extra admin metadata tables and tighten public catalog views
-- This migration keeps the single-source model in public.listings/public.profiles.

-- Remove admin metadata tables introduced previously.
drop trigger if exists admin_categories_set_updated_at on public.admin_categories;
drop trigger if exists admin_commissions_set_updated_at on public.admin_commissions;
drop table if exists public.admin_commissions cascade;
drop table if exists public.admin_categories cascade;

-- Admin access policies for base tables under RLS.
drop policy if exists "Admins can read all profiles" on public.profiles;
drop policy if exists "Admins can update all profiles" on public.profiles;
drop policy if exists "Admins can read all listings" on public.listings;
drop policy if exists "Admins can manage all listings" on public.listings;
drop policy if exists "Admins can read all orders" on public.orders;
drop policy if exists "Admins can update all orders" on public.orders;
drop policy if exists "Admins can read all order items" on public.order_items;
drop policy if exists "Admins can update all order items" on public.order_items;

create policy "Admins can read all profiles"
on public.profiles
for select
to authenticated
using (
  exists (
    select 1
    from public.profiles p
    where p.id = auth.uid() and p.role = 'ADMIN'
  )
);

create policy "Admins can update all profiles"
on public.profiles
for update
to authenticated
using (
  exists (
    select 1
    from public.profiles p
    where p.id = auth.uid() and p.role = 'ADMIN'
  )
)
with check (
  exists (
    select 1
    from public.profiles p
    where p.id = auth.uid() and p.role = 'ADMIN'
  )
);

create policy "Admins can read all listings"
on public.listings
for select
to authenticated
using (
  exists (
    select 1
    from public.profiles p
    where p.id = auth.uid() and p.role = 'ADMIN'
  )
);

create policy "Admins can manage all listings"
on public.listings
for all
to authenticated
using (
  exists (
    select 1
    from public.profiles p
    where p.id = auth.uid() and p.role = 'ADMIN'
  )
)
with check (
  exists (
    select 1
    from public.profiles p
    where p.id = auth.uid() and p.role = 'ADMIN'
  )
);

create policy "Admins can read all orders"
on public.orders
for select
to authenticated
using (
  exists (
    select 1
    from public.profiles p
    where p.id = auth.uid() and p.role = 'ADMIN'
  )
);

create policy "Admins can update all orders"
on public.orders
for update
to authenticated
using (
  exists (
    select 1
    from public.profiles p
    where p.id = auth.uid() and p.role = 'ADMIN'
  )
)
with check (
  exists (
    select 1
    from public.profiles p
    where p.id = auth.uid() and p.role = 'ADMIN'
  )
);

create policy "Admins can read all order items"
on public.order_items
for select
to authenticated
using (
  exists (
    select 1
    from public.profiles p
    where p.id = auth.uid() and p.role = 'ADMIN'
  )
);

create policy "Admins can update all order items"
on public.order_items
for update
to authenticated
using (
  exists (
    select 1
    from public.profiles p
    where p.id = auth.uid() and p.role = 'ADMIN'
  )
)
with check (
  exists (
    select 1
    from public.profiles p
    where p.id = auth.uid() and p.role = 'ADMIN'
  )
);

-- Remove old view names flagged as unrestricted.
drop view if exists public.v_catalog_categories;
drop view if exists public.v_catalog_listings;
drop view if exists public.v_catalog_reviews;
drop view if exists public.v_catalog_partners;
drop view if exists public.v_catalog_destinations;
drop view if exists public.v_catalog_testimonials;
drop view if exists public.v_catalog_commission_rates;

-- Remove catalog_public views as well; base tables are now the only source.
drop view if exists public.catalog_public_categories;
drop view if exists public.catalog_public_listings;
drop view if exists public.catalog_public_reviews;
drop view if exists public.catalog_public_partners;
drop view if exists public.catalog_public_destinations;
drop view if exists public.catalog_public_testimonials;
drop view if exists public.catalog_public_commission_rates;
