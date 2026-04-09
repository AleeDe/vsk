-- VSK Marketplace: keep profile.role synchronized with auth app metadata role

-- Backfill roles for existing users when app metadata role exists.
update public.profiles p
set role = case upper(coalesce(u.raw_app_meta_data ->> 'role', u.raw_app_meta_data ->> 'user_role', ''))
  when 'ADMIN' then 'ADMIN'::public.user_role
  when 'PARTNER' then 'PARTNER'::public.user_role
  when 'CUSTOMER' then 'CUSTOMER'::public.user_role
  else p.role
end
from auth.users u
where u.id = p.id;

create or replace function public.sync_profile_role_from_auth_metadata()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  mapped_role public.user_role;
  role_text text;
begin
  role_text := upper(coalesce(new.raw_app_meta_data ->> 'role', new.raw_app_meta_data ->> 'user_role', ''));

  mapped_role := case role_text
    when 'ADMIN' then 'ADMIN'::public.user_role
    when 'PARTNER' then 'PARTNER'::public.user_role
    when 'CUSTOMER' then 'CUSTOMER'::public.user_role
    else null
  end;

  if mapped_role is null then
    return new;
  end if;

  update public.profiles
  set role = mapped_role
  where id = new.id;

  return new;
end;
$$;

drop trigger if exists on_auth_user_role_sync on auth.users;
create trigger on_auth_user_role_sync
after insert or update of raw_app_meta_data
on auth.users
for each row
execute function public.sync_profile_role_from_auth_metadata();
