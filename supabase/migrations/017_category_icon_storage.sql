-- VSK Marketplace: category icon storage bucket for admin uploads

insert into storage.buckets (id, name, public)
values ('category-icons', 'category-icons', true)
on conflict (id) do nothing;

drop policy if exists "Category icons are publicly readable" on storage.objects;
create policy "Category icons are publicly readable"
on storage.objects
for select
using (bucket_id = 'category-icons');

drop policy if exists "Admins can upload category icons" on storage.objects;
create policy "Admins can upload category icons"
on storage.objects
for insert
to authenticated
with check (
  bucket_id = 'category-icons'
  and exists (
    select 1
    from public.profiles p
    where p.id = auth.uid() and p.role = 'ADMIN'
  )
);

drop policy if exists "Admins can update category icons" on storage.objects;
create policy "Admins can update category icons"
on storage.objects
for update
to authenticated
using (
  bucket_id = 'category-icons'
  and exists (
    select 1
    from public.profiles p
    where p.id = auth.uid() and p.role = 'ADMIN'
  )
)
with check (
  bucket_id = 'category-icons'
  and exists (
    select 1
    from public.profiles p
    where p.id = auth.uid() and p.role = 'ADMIN'
  )
);

drop policy if exists "Admins can delete category icons" on storage.objects;
create policy "Admins can delete category icons"
on storage.objects
for delete
to authenticated
using (
  bucket_id = 'category-icons'
  and exists (
    select 1
    from public.profiles p
    where p.id = auth.uid() and p.role = 'ADMIN'
  )
);
