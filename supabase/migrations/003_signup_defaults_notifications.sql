-- VSK Marketplace: defaults for profile dropdown features on signup

create or replace function public.handle_new_user_defaults()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.user_settings (user_id)
  values (new.id)
  on conflict (user_id) do nothing;

  insert into public.user_notifications (user_id, title, message, kind)
  values (
    new.id,
    'Welcome to VSK',
    'Your account is ready. Explore services, products, and save items to your wishlist.',
    'system'
  );

  return new;
end;
$$;

create trigger on_auth_user_created_defaults
after insert on auth.users
for each row execute function public.handle_new_user_defaults();

-- Backfill for existing users
insert into public.user_settings (user_id)
select p.id
from public.profiles p
left join public.user_settings us on us.user_id = p.id
where us.user_id is null;

insert into public.user_notifications (user_id, title, message, kind)
select
  p.id,
  'Welcome to VSK',
  'Your account is ready. Explore services, products, and save items to your wishlist.',
  'system'
from public.profiles p
where not exists (
  select 1
  from public.user_notifications n
  where n.user_id = p.id
    and n.title = 'Welcome to VSK'
);
