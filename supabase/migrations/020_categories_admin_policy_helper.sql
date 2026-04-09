-- VSK Marketplace: safer admin policy checks using SECURITY DEFINER helper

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

alter table public.categories enable row level security;

drop policy if exists "Admins can insert categories" on public.categories;
drop policy if exists "Admins can update categories" on public.categories;
drop policy if exists "Admins can delete categories" on public.categories;

create policy "Admins can insert categories"
on public.categories
for insert
to authenticated
with check (public.is_admin());

create policy "Admins can update categories"
on public.categories
for update
to authenticated
using (public.is_admin())
with check (public.is_admin());

create policy "Admins can delete categories"
on public.categories
for delete
to authenticated
using (public.is_admin());

-- Replace recursive admin policies that reference public.profiles inside
-- profiles/table policies. This prevents cross-table 500 errors under RLS.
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
using (public.is_admin());

create policy "Admins can update all profiles"
on public.profiles
for update
to authenticated
using (public.is_admin())
with check (public.is_admin());

create policy "Admins can read all listings"
on public.listings
for select
to authenticated
using (public.is_admin());

create policy "Admins can manage all listings"
on public.listings
for all
to authenticated
using (public.is_admin())
with check (public.is_admin());

create policy "Admins can read all orders"
on public.orders
for select
to authenticated
using (public.is_admin());

create policy "Admins can update all orders"
on public.orders
for update
to authenticated
using (public.is_admin())
with check (public.is_admin());

create policy "Admins can read all order items"
on public.order_items
for select
to authenticated
using (public.is_admin());

create policy "Admins can update all order items"
on public.order_items
for update
to authenticated
using (public.is_admin())
with check (public.is_admin());
