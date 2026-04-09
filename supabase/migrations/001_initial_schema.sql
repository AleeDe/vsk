-- VSK Marketplace Phase 2: Initial schema, trigger, and RLS

-- Enums
create type public.user_role as enum ('CUSTOMER', 'PARTNER', 'ADMIN');
create type public.listing_type as enum ('SERVICE', 'PHYSICAL_PRODUCT');
create type public.order_status as enum ('PENDING', 'CONFIRMED', 'DISPATCHED', 'COMPLETED', 'CANCELLED');

-- Profiles table extends auth.users
create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text,
  avatar_url text,
  role public.user_role not null default 'CUSTOMER',
  phone text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- Unified listings for services and physical products
create table public.listings (
  id uuid primary key default gen_random_uuid(),
  vendor_id uuid not null references public.profiles(id) on delete cascade,
  type public.listing_type not null,
  title text not null,
  slug text not null unique,
  description text not null,
  short_description text,
  price numeric(12,2) not null check (price >= 0),
  currency text not null default 'PKR',
  images text[] not null default '{}',
  tags text[] not null default '{}',
  status text not null default 'active',
  featured boolean not null default false,
  stock integer check (stock is null or stock >= 0),
  cash_on_delivery boolean,
  location_details jsonb,
  category_id text,
  category_name text,
  category_slug text,
  city text,
  country text,
  rating numeric(3,2) not null default 0,
  review_count integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index listings_vendor_id_idx on public.listings(vendor_id);
create index listings_type_idx on public.listings(type);
create index listings_status_idx on public.listings(status);

-- Orders are owned by the customer
create table public.orders (
  id uuid primary key default gen_random_uuid(),
  customer_id uuid not null references public.profiles(id) on delete restrict,
  status public.order_status not null default 'PENDING',
  payment_status text not null default 'pending',
  payment_method text,
  subtotal numeric(12,2) not null default 0,
  tax numeric(12,2) not null default 0,
  fees numeric(12,2) not null default 0,
  total numeric(12,2) not null default 0,
  currency text not null default 'PKR',
  shipping_address jsonb,
  customer_details jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index orders_customer_id_idx on public.orders(customer_id);
create index orders_status_idx on public.orders(status);

-- Order items track vendor-level fulfillment
create table public.order_items (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.orders(id) on delete cascade,
  listing_id uuid references public.listings(id) on delete set null,
  vendor_id uuid not null references public.profiles(id) on delete restrict,
  title text not null,
  type public.listing_type not null,
  quantity integer not null default 1 check (quantity > 0),
  price numeric(12,2) not null check (price >= 0),
  currency text not null default 'PKR',
  status public.order_status not null default 'PENDING',
  selected_variants jsonb,
  service_details jsonb,
  commission_rate numeric(5,2) not null default 0,
  commission_amount numeric(12,2) not null default 0,
  vendor_earnings numeric(12,2) not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index order_items_order_id_idx on public.order_items(order_id);
create index order_items_vendor_id_idx on public.order_items(vendor_id);

-- Timestamp helper
create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create trigger profiles_set_updated_at
before update on public.profiles
for each row execute function public.set_updated_at();

create trigger listings_set_updated_at
before update on public.listings
for each row execute function public.set_updated_at();

create trigger orders_set_updated_at
before update on public.orders
for each row execute function public.set_updated_at();

create trigger order_items_set_updated_at
before update on public.order_items
for each row execute function public.set_updated_at();

-- Auto-create profile on signup
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, full_name, avatar_url, role)
  values (
    new.id,
    coalesce(new.raw_user_meta_data ->> 'full_name', split_part(new.email, '@', 1)),
    null,
    'CUSTOMER'
  )
  on conflict (id) do nothing;

  return new;
end;
$$;

create trigger on_auth_user_created
after insert on auth.users
for each row execute function public.handle_new_user();

-- Row level security
alter table public.profiles enable row level security;
alter table public.listings enable row level security;
alter table public.orders enable row level security;
alter table public.order_items enable row level security;

-- Profiles policies
create policy "Public can read profiles"
on public.profiles
for select
using (true);

create policy "Users can update own profile"
on public.profiles
for update
to authenticated
using (auth.uid() = id)
with check (auth.uid() = id);

-- Listings policies
create policy "Public can read active listings"
on public.listings
for select
using (status = 'active');

create policy "Partners can insert own listings"
on public.listings
for insert
to authenticated
with check (
  auth.uid() = vendor_id
  and exists (
    select 1
    from public.profiles p
    where p.id = auth.uid() and p.role = 'PARTNER'
  )
);

create policy "Partners can update own listings"
on public.listings
for update
to authenticated
using (
  auth.uid() = vendor_id
  and exists (
    select 1
    from public.profiles p
    where p.id = auth.uid() and p.role = 'PARTNER'
  )
)
with check (
  auth.uid() = vendor_id
  and exists (
    select 1
    from public.profiles p
    where p.id = auth.uid() and p.role = 'PARTNER'
  )
);

create policy "Partners can delete own listings"
on public.listings
for delete
to authenticated
using (
  auth.uid() = vendor_id
  and exists (
    select 1
    from public.profiles p
    where p.id = auth.uid() and p.role = 'PARTNER'
  )
);

-- Orders policies
create policy "Customers can read own orders"
on public.orders
for select
to authenticated
using (auth.uid() = customer_id);

create policy "Customers can create own orders"
on public.orders
for insert
to authenticated
with check (auth.uid() = customer_id);

create policy "Customers can update own orders"
on public.orders
for update
to authenticated
using (auth.uid() = customer_id)
with check (auth.uid() = customer_id);

-- Order item policies
create policy "Customers can read their order items"
on public.order_items
for select
to authenticated
using (
  exists (
    select 1
    from public.orders o
    where o.id = order_id and o.customer_id = auth.uid()
  )
);

create policy "Partners can read own vendor order items"
on public.order_items
for select
to authenticated
using (vendor_id = auth.uid());

create policy "Partners can update own vendor order items"
on public.order_items
for update
to authenticated
using (vendor_id = auth.uid())
with check (vendor_id = auth.uid());
