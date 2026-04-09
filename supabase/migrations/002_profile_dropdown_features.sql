-- VSK Marketplace: Profile dropdown feature tables
-- Adds wishlist, notifications, and user settings with RLS policies.

create table public.wishlist_items (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  listing_id uuid not null references public.listings(id) on delete cascade,
  created_at timestamptz not null default now(),
  unique (user_id, listing_id)
);

create index wishlist_items_user_id_idx on public.wishlist_items(user_id);
create index wishlist_items_listing_id_idx on public.wishlist_items(listing_id);

create table public.user_notifications (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  title text not null,
  message text not null,
  kind text not null default 'info',
  is_read boolean not null default false,
  metadata jsonb,
  read_at timestamptz,
  created_at timestamptz not null default now()
);

create index user_notifications_user_id_idx on public.user_notifications(user_id);
create index user_notifications_user_id_created_at_idx on public.user_notifications(user_id, created_at desc);
create index user_notifications_user_id_is_read_idx on public.user_notifications(user_id, is_read);

create table public.user_settings (
  user_id uuid primary key references public.profiles(id) on delete cascade,
  marketing_emails boolean not null default true,
  order_updates boolean not null default true,
  wishlist_alerts boolean not null default true,
  push_notifications boolean not null default false,
  preferred_currency text not null default 'PKR',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create trigger user_settings_set_updated_at
before update on public.user_settings
for each row execute function public.set_updated_at();

alter table public.wishlist_items enable row level security;
alter table public.user_notifications enable row level security;
alter table public.user_settings enable row level security;

create policy "Users can read own wishlist"
on public.wishlist_items
for select
to authenticated
using (auth.uid() = user_id);

create policy "Users can add own wishlist"
on public.wishlist_items
for insert
to authenticated
with check (auth.uid() = user_id);

create policy "Users can delete own wishlist"
on public.wishlist_items
for delete
to authenticated
using (auth.uid() = user_id);

create policy "Users can read own notifications"
on public.user_notifications
for select
to authenticated
using (auth.uid() = user_id);

create policy "Users can update own notifications"
on public.user_notifications
for update
to authenticated
using (auth.uid() = user_id)
with check (auth.uid() = user_id);

create policy "Users can insert own notifications"
on public.user_notifications
for insert
to authenticated
with check (auth.uid() = user_id);

create policy "Users can read own settings"
on public.user_settings
for select
to authenticated
using (auth.uid() = user_id);

create policy "Users can insert own settings"
on public.user_settings
for insert
to authenticated
with check (auth.uid() = user_id);

create policy "Users can update own settings"
on public.user_settings
for update
to authenticated
using (auth.uid() = user_id)
with check (auth.uid() = user_id);
