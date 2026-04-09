-- VSK Marketplace: additional hardening for catalog read access
-- Strategy:
-- 1) Revoke direct access to underlying catalog tables from anon/authenticated
-- 2) Expose read-only views for frontend consumption
-- 3) Grant SELECT on views only

-- Revoke direct table access
revoke all on table public.catalog_categories from anon, authenticated;
revoke all on table public.catalog_listings from anon, authenticated;
revoke all on table public.catalog_reviews from anon, authenticated;
revoke all on table public.catalog_partners from anon, authenticated;
revoke all on table public.catalog_orders from anon, authenticated;
revoke all on table public.catalog_destinations from anon, authenticated;
revoke all on table public.catalog_testimonials from anon, authenticated;
revoke all on table public.catalog_commission_rates from anon, authenticated;

-- Read-only safe views. Use definer mode because direct table grants are revoked.
create or replace view public.v_catalog_categories
with (security_invoker = false)
as
select
  id,
  name,
  slug,
  type,
  icon,
  description,
  attributes,
  active,
  item_count,
  created_at
from public.catalog_categories
where active = true;

create or replace view public.v_catalog_listings
with (security_invoker = false)
as
select
  id,
  title,
  slug,
  type,
  category_id,
  category_name,
  category_slug,
  vendor_id,
  vendor_name,
  vendor_avatar,
  price,
  original_price,
  currency,
  images,
  description,
  short_description,
  attributes,
  rating,
  review_count,
  status,
  featured,
  tags,
  availability,
  processing_days,
  stock,
  variants,
  weight,
  dimensions,
  cash_on_delivery,
  location,
  city,
  country,
  created_at,
  updated_at
from public.catalog_listings
where status = 'active';

create or replace view public.v_catalog_reviews
with (security_invoker = false)
as
select
  id,
  listing_id,
  user_id,
  user_name,
  user_avatar,
  rating,
  title,
  body,
  created_at,
  helpful
from public.catalog_reviews;

create or replace view public.v_catalog_partners
with (security_invoker = false)
as
select
  id,
  user_id,
  business_name,
  description,
  logo,
  website,
  phone,
  email,
  kyc_status,
  categories,
  rating,
  review_count,
  total_orders,
  total_revenue,
  active_listings,
  commission_tier,
  bank_details,
  documents,
  city,
  created_at
from public.catalog_partners;

create or replace view public.v_catalog_destinations
with (security_invoker = false)
as
select
  id,
  name,
  image,
  tags,
  listings_count
from public.catalog_destinations;

create or replace view public.v_catalog_testimonials
with (security_invoker = false)
as
select
  id,
  name,
  role,
  avatar,
  rating,
  text,
  location
from public.catalog_testimonials;

create or replace view public.v_catalog_commission_rates
with (security_invoker = false)
as
select
  id,
  category_id,
  category_name,
  percentage,
  effective_date
from public.catalog_commission_rates;

-- Grant read access on views only
grant select on public.v_catalog_categories to anon, authenticated;
grant select on public.v_catalog_listings to anon, authenticated;
grant select on public.v_catalog_reviews to anon, authenticated;
grant select on public.v_catalog_partners to anon, authenticated;
grant select on public.v_catalog_destinations to anon, authenticated;
grant select on public.v_catalog_testimonials to anon, authenticated;
grant select on public.v_catalog_commission_rates to anon, authenticated;
