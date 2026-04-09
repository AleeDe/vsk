-- VSK Marketplace: normalize listing categories into a dedicated table

create table if not exists public.categories (
  id uuid primary key default gen_random_uuid(),
  type public.listing_type not null,
  slug text not null,
  name text not null,
  icon text,
  description text,
  sort_order integer not null default 0,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (type, slug)
);

create index if not exists categories_type_idx on public.categories(type);
create index if not exists categories_active_idx on public.categories(is_active);
create index if not exists categories_sort_order_idx on public.categories(sort_order);

create trigger categories_set_updated_at
before update on public.categories
for each row execute function public.set_updated_at();

alter table public.categories enable row level security;

drop policy if exists "Public can read active categories" on public.categories;
create policy "Public can read active categories"
on public.categories
for select
using (is_active = true);

drop policy if exists "Admins can manage categories" on public.categories;
create policy "Admins can manage categories"
on public.categories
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

alter table public.listings
  add column if not exists category_uuid uuid;

create index if not exists listings_category_uuid_idx on public.listings(category_uuid);

insert into public.categories (type, slug, name, is_active)
select distinct
  l.type,
  l.category_slug,
  coalesce(l.category_name, initcap(replace(l.category_slug, '-', ' '))),
  true
from public.listings l
where l.category_slug is not null
on conflict (type, slug) do update
set
  name = excluded.name,
  is_active = true;

update public.listings l
set category_uuid = c.id
from public.categories c
where l.category_slug = c.slug
  and l.type = c.type
  and (l.category_uuid is null or l.category_uuid <> c.id);

alter table public.listings
  drop constraint if exists listings_category_uuid_fkey;

alter table public.listings
  add constraint listings_category_uuid_fkey
  foreign key (category_uuid)
  references public.categories(id)
  on delete set null;
