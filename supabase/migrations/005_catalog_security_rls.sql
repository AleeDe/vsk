-- VSK Marketplace: secure catalog tables (remove UNRESTRICTED state)
-- Strategy: public read-only access, no insert/update/delete from anon/authenticated.

alter table public.catalog_categories enable row level security;
alter table public.catalog_listings enable row level security;
alter table public.catalog_reviews enable row level security;
alter table public.catalog_partners enable row level security;
alter table public.catalog_orders enable row level security;
alter table public.catalog_destinations enable row level security;
alter table public.catalog_testimonials enable row level security;
alter table public.catalog_commission_rates enable row level security;

alter table public.catalog_categories force row level security;
alter table public.catalog_listings force row level security;
alter table public.catalog_reviews force row level security;
alter table public.catalog_partners force row level security;
alter table public.catalog_orders force row level security;
alter table public.catalog_destinations force row level security;
alter table public.catalog_testimonials force row level security;
alter table public.catalog_commission_rates force row level security;

-- Clear any permissive policies if they already exist from previous iterations.
drop policy if exists "Public can read catalog categories" on public.catalog_categories;
drop policy if exists "Public can read catalog listings" on public.catalog_listings;
drop policy if exists "Public can read catalog reviews" on public.catalog_reviews;
drop policy if exists "Public can read catalog partners" on public.catalog_partners;
drop policy if exists "Public can read catalog destinations" on public.catalog_destinations;
drop policy if exists "Public can read catalog testimonials" on public.catalog_testimonials;
drop policy if exists "Public can read catalog commission rates" on public.catalog_commission_rates;

-- Read-only policies for frontend usage.
create policy "Public can read catalog categories"
on public.catalog_categories
for select
using (true);

create policy "Public can read catalog listings"
on public.catalog_listings
for select
using (true);

create policy "Public can read catalog reviews"
on public.catalog_reviews
for select
using (true);

create policy "Public can read catalog partners"
on public.catalog_partners
for select
using (true);

-- Intentionally no select policy on catalog_orders.
-- This blocks anon/authenticated clients from reading seeded order data.

create policy "Public can read catalog destinations"
on public.catalog_destinations
for select
using (true);

create policy "Public can read catalog testimonials"
on public.catalog_testimonials
for select
using (true);

create policy "Public can read catalog commission rates"
on public.catalog_commission_rates
for select
using (true);
