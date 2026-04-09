-- VSK Marketplace: remove catalog_public_* views
-- Keep single source only in base tables like listings/profiles/orders.

drop view if exists public.catalog_public_categories;
drop view if exists public.catalog_public_listings;
drop view if exists public.catalog_public_reviews;
drop view if exists public.catalog_public_partners;
drop view if exists public.catalog_public_destinations;
drop view if exists public.catalog_public_testimonials;
drop view if exists public.catalog_public_commission_rates;
