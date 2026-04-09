-- Verify single-source catalog setup after migration 009

-- 1) Confirm dropped duplicate storage tables are gone
select
  table_name
from information_schema.tables
where table_schema = 'public'
  and table_name like 'catalog_%'
order by table_name;

-- Expected: 0 rows

-- 2) Confirm view layer exists
select
  table_name as view_name
from information_schema.views
where table_schema = 'public'
  and table_name like 'v_catalog_%'
order by table_name;

-- Expected: v_catalog_categories, v_catalog_listings, v_catalog_reviews,
--           v_catalog_partners, v_catalog_destinations,
--           v_catalog_testimonials, v_catalog_commission_rates

-- 3) Check grants on views for frontend roles
select
  table_name,
  grantee,
  privilege_type
from information_schema.role_table_grants
where table_schema = 'public'
  and table_name like 'v_catalog_%'
  and grantee in ('anon', 'authenticated')
order by table_name, grantee, privilege_type;

-- Expected: SELECT for anon and authenticated on each v_catalog_* view

-- 4) Confirm no direct grants remain on old catalog tables
select
  table_name,
  grantee,
  privilege_type
from information_schema.role_table_grants
where table_schema = 'public'
  and table_name like 'catalog_%'
  and grantee in ('anon', 'authenticated')
order by table_name, grantee, privilege_type;

-- Expected: 0 rows

-- 5) Smoke-test view data (should reflect listings source)
select count(*) as active_listings_count from public.v_catalog_listings;
select count(*) as derived_categories_count from public.v_catalog_categories;
select count(*) as derived_destinations_count from public.v_catalog_destinations;

-- 6) Validate status filter behavior
select
  count(*) filter (where status = 'active') as active,
  count(*) filter (where status <> 'active') as non_active
from public.listings;

select
  count(*) as view_rows
from public.v_catalog_listings;

-- Expected: view_rows == active
