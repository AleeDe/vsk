-- VSK Marketplace: reliable profile read for authenticated user

create or replace function public.get_my_profile()
returns table (
  id uuid,
  full_name text,
  avatar_url text,
  role public.user_role,
  phone text,
  created_at timestamptz
)
language sql
security definer
set search_path = public
as $$
  select p.id, p.full_name, p.avatar_url, p.role, p.phone, p.created_at
  from public.profiles p
  where p.id = auth.uid()
  limit 1;
$$;

revoke all on function public.get_my_profile() from public;
grant execute on function public.get_my_profile() to authenticated;
