-- VSK Marketplace: explicit grants for categories table operations
-- RLS policies still control which authenticated users can write.

grant usage on schema public to authenticated;
grant select on public.categories to anon, authenticated;
grant insert, update, delete on public.categories to authenticated;
