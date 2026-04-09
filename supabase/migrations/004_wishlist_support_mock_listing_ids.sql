-- VSK Marketplace: allow wishlist to store mock/non-UUID listing identifiers

alter table public.wishlist_items
  add column if not exists listing_ref text;

alter table public.wishlist_items
  alter column listing_id drop not null;

alter table public.wishlist_items
  drop constraint if exists wishlist_items_listing_id_fkey;

alter table public.wishlist_items
  drop constraint if exists wishlist_items_user_id_listing_id_key;

drop index if exists wishlist_items_listing_id_idx;

create index if not exists wishlist_items_listing_id_idx
  on public.wishlist_items(listing_id)
  where listing_id is not null;

create index if not exists wishlist_items_listing_ref_idx
  on public.wishlist_items(listing_ref)
  where listing_ref is not null;

create unique index if not exists wishlist_items_user_listing_uuid_uniq
  on public.wishlist_items(user_id, listing_id)
  where listing_id is not null;

create unique index if not exists wishlist_items_user_listing_ref_uniq
  on public.wishlist_items(user_id, listing_ref)
  where listing_ref is not null;

alter table public.wishlist_items
  drop constraint if exists wishlist_items_listing_presence_check;

alter table public.wishlist_items
  add constraint wishlist_items_listing_presence_check
  check (listing_id is not null or listing_ref is not null);