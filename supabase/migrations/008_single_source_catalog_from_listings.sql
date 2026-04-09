-- VSK Marketplace: single-source model for live catalog data
-- Source of truth: public.listings (and public.profiles for vendor display)

-- Extend listings with fields used by frontend catalog UI.
alter table public.listings
  add column if not exists attributes jsonb not null default '{}'::jsonb,
  add column if not exists processing_days integer,
  add column if not exists variants jsonb,
  add column if not exists weight numeric(10,2),
  add column if not exists dimensions text;

-- Categories view derived from active listings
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

-- Listings view derived from active listings + profile data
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

grant select on public.v_catalog_categories to anon, authenticated;
grant select on public.v_catalog_listings to anon, authenticated;
