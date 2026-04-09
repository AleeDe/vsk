-- VSK Marketplace: remove denormalized listing category snapshot columns
-- Keep category relationship strictly through listings.category_uuid -> categories.id

-- Remove trigger/function that only existed to sync removed snapshot fields.
drop trigger if exists listings_sync_category_snapshot on public.listings;
drop function if exists public.sync_listing_category_snapshot();

-- Ensure relationship column exists and foreign key is present.
alter table public.listings
  add column if not exists category_uuid uuid;

alter table public.listings
  drop constraint if exists listings_category_uuid_fkey;

alter table public.listings
  add constraint listings_category_uuid_fkey
  foreign key (category_uuid)
  references public.categories(id)
  on delete set null;

create index if not exists listings_category_uuid_idx on public.listings(category_uuid);

-- Backfill missing relationship where legacy slug values still exist.
update public.listings l
set category_uuid = c.id
from public.categories c
where l.category_uuid is null
  and l.category_slug = c.slug
  and l.type = c.type;

-- Drop legacy duplicated fields from listings.
alter table public.listings
  drop column if exists category_id,
  drop column if exists category_name,
  drop column if exists category_slug;
