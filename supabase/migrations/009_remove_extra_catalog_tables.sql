-- VSK Marketplace: remove duplicate catalog storage tables
-- Keep single source of truth in public.listings/public.profiles and expose read-only views.

-- Drop old views first so they can be recreated independently of dropped tables.
drop view if exists public.v_catalog_categories;
drop view if exists public.v_catalog_listings;
drop view if exists public.v_catalog_reviews;
drop view if exists public.v_catalog_partners;
drop view if exists public.v_catalog_destinations;
drop view if exists public.v_catalog_testimonials;
drop view if exists public.v_catalog_commission_rates;

-- Remove duplicate catalog tables.
drop table if exists public.catalog_reviews cascade;
drop table if exists public.catalog_orders cascade;
drop table if exists public.catalog_partners cascade;
drop table if exists public.catalog_listings cascade;
drop table if exists public.catalog_categories cascade;
drop table if exists public.catalog_destinations cascade;
drop table if exists public.catalog_testimonials cascade;
drop table if exists public.catalog_commission_rates cascade;

-- Recreate views from single source tables and static view data where needed.
create or replace view public.v_catalog_categories
with (security_invoker = false)
as
select
  coalesce(l.category_id, 'cat_' || coalesce(l.category_slug, 'uncategorized')) as id,
  coalesce(l.category_name, initcap(replace(coalesce(l.category_slug, 'category'), '-', ' '))) as name,
  coalesce(l.category_slug, 'category') as slug,
  l.type::text as type,
  null::text as icon,
  null::text as description,
  '{}'::jsonb as attributes,
  true as active,
  count(*)::integer as item_count,
  now() as created_at
from public.listings l
where l.status = 'active'
  and l.category_slug is not null
group by l.category_id, l.category_name, l.category_slug, l.type;

create or replace view public.v_catalog_listings
with (security_invoker = false)
as
select
  l.id::text as id,
  l.title,
  l.slug,
  l.type::text as type,
  l.category_id,
  l.category_name,
  l.category_slug,
  l.vendor_id::text as vendor_id,
  coalesce(p.full_name, split_part(coalesce(p.id::text, ''), '-', 1), 'Partner') as vendor_name,
  p.avatar_url as vendor_avatar,
  l.price,
  null::numeric(12,2) as original_price,
  l.currency,
  l.images,
  l.description,
  l.short_description,
  coalesce(l.attributes, '{}'::jsonb) as attributes,
  l.rating,
  l.review_count,
  l.status,
  l.featured,
  l.tags,
  null::jsonb as availability,
  l.processing_days,
  l.stock,
  l.variants,
  l.weight,
  l.dimensions,
  l.cash_on_delivery,
  nullif(l.location_details::text, 'null') as location,
  l.city,
  l.country,
  l.created_at,
  l.updated_at
from public.listings l
left join public.profiles p on p.id = l.vendor_id
where l.status = 'active';

create or replace view public.v_catalog_destinations
with (security_invoker = false)
as
select
  lower(replace(l.city, ' ', '-')) as id,
  l.city as name,
  coalesce((max(l.images))[1], 'https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=600&q=80') as image,
  array_remove(
    array[
      case when bool_or(l.type::text = 'SERVICE') then 'Services' end,
      case when bool_or(l.type::text = 'PHYSICAL_PRODUCT') then 'Shopping' end,
      coalesce(max(l.country), 'Pakistan')
    ],
    null
  ) as tags,
  count(*)::integer as listings_count
from public.listings l
where l.status = 'active'
  and l.city is not null
group by l.city;

create or replace view public.v_catalog_reviews
with (security_invoker = false)
as
select
  null::text as id,
  null::text as listing_id,
  null::text as user_id,
  null::text as user_name,
  null::text as user_avatar,
  null::integer as rating,
  null::text as title,
  null::text as body,
  null::timestamptz as created_at,
  0::integer as helpful
where false;

create or replace view public.v_catalog_partners
with (security_invoker = false)
as
select
  p.id::text as id,
  p.id::text as user_id,
  coalesce(p.full_name, 'Partner') as business_name,
  null::text as description,
  p.avatar_url as logo,
  null::text as website,
  p.phone,
  null::text as email,
  'approved'::text as kyc_status,
  '{}'::text[] as categories,
  0::numeric(3,2) as rating,
  0::integer as review_count,
  0::integer as total_orders,
  0::numeric(14,2) as total_revenue,
  0::integer as active_listings,
  'standard'::text as commission_tier,
  null::jsonb as bank_details,
  null::jsonb as documents,
  null::text as city,
  p.created_at
from public.profiles p
where p.role = 'PARTNER';

create or replace view public.v_catalog_testimonials
with (security_invoker = false)
as
select *
from (
  values
    ('t1', 'Muhammad Raza', 'Travel Blogger', 'https://api.dicebear.com/7.x/avataaars/svg?seed=raza', 5, 'VSK completely changed how I plan trips. I booked my hotel, visa service, and travel gear all in one place. The checkout experience is seamless.', 'Lahore'),
    ('t2', 'Fatima Zahra', 'Frequent Traveler', 'https://api.dicebear.com/7.x/avataaars/svg?seed=fatima', 5, 'I was impressed by the quality of the local vendors on VSK. Got authentic Hunza dry fruits delivered in 2 days. Will definitely order again!', 'Islamabad'),
    ('t3', 'Bilal Ahmed', 'Business Traveler', 'https://api.dicebear.com/7.x/avataaars/svg?seed=bilal', 4, 'The visa processing service was fantastic. Everything was handled professionally and my UK visa came through without any hassle.', 'Karachi')
) as t(id, name, role, avatar, rating, text, location);

create or replace view public.v_catalog_commission_rates
with (security_invoker = false)
as
select *
from (
  values
    ('cr_1', 'cat_accommodation', 'Accommodation', 15::numeric(5,2), '2025-01-01'::date),
    ('cr_2', 'cat_food', 'Food Services', 12::numeric(5,2), '2025-01-01'::date),
    ('cr_3', 'cat_visa', 'Visa Services', 18::numeric(5,2), '2025-01-01'::date),
    ('cr_4', 'cat_documentation', 'Documentation', 20::numeric(5,2), '2025-01-01'::date),
    ('cr_5', 'cat_accessories', 'Accessories', 12::numeric(5,2), '2025-01-01'::date),
    ('cr_6', 'cat_clothing', 'Clothing', 12::numeric(5,2), '2025-01-01'::date),
    ('cr_7', 'cat_food_products', 'Food & Dry Fruits', 10::numeric(5,2), '2025-01-01'::date),
    ('cr_8', 'cat_essentials', 'Travel Essentials', 12::numeric(5,2), '2025-01-01'::date)
) as c(id, category_id, category_name, percentage, effective_date);

grant select on public.v_catalog_categories to anon, authenticated;
grant select on public.v_catalog_listings to anon, authenticated;
grant select on public.v_catalog_reviews to anon, authenticated;
grant select on public.v_catalog_partners to anon, authenticated;
grant select on public.v_catalog_destinations to anon, authenticated;
grant select on public.v_catalog_testimonials to anon, authenticated;
grant select on public.v_catalog_commission_rates to anon, authenticated;
