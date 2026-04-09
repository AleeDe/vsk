-- VSK Marketplace: enforce admin-only category writes with explicit policies

alter table public.categories enable row level security;

-- Remove prior broad policy to avoid overlap/confusion.
drop policy if exists "Admins can manage categories" on public.categories;
drop policy if exists "Authenticated can read categories" on public.categories;
drop policy if exists "Public can read active categories" on public.categories;
drop policy if exists "Admins can insert categories" on public.categories;
drop policy if exists "Admins can update categories" on public.categories;
drop policy if exists "Admins can delete categories" on public.categories;

-- Public catalog access: only active categories are visible.
create policy "Public can read active categories"
on public.categories
for select
to anon, authenticated
using (is_active = true);

-- Authenticated users can read all categories (needed for admin dashboard).
create policy "Authenticated can read categories"
on public.categories
for select
to authenticated
using (true);

-- Writes are restricted to users whose profile role is ADMIN.
create policy "Admins can insert categories"
on public.categories
for insert
to authenticated
with check (
  exists (
    select 1
    from public.profiles p
    where p.id = auth.uid() and p.role = 'ADMIN'
  )
);

create policy "Admins can update categories"
on public.categories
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

create policy "Admins can delete categories"
on public.categories
for delete
to authenticated
using (
  exists (
    select 1
    from public.profiles p
    where p.id = auth.uid() and p.role = 'ADMIN'
  )
);
