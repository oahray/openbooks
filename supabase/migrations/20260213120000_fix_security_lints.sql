-- Fix Supabase database lints:
-- - 0010_security_definer_view: ensure view runs as invoker
-- - 0013_rls_disabled_in_public: enable RLS on lookup table exposed via PostgREST

-- 1) Make public_summaries_v SECURITY INVOKER (not definer)
do $$
begin
  -- If the view exists, force invoker semantics (Postgres 15+).
  if exists (
    select 1
    from pg_class c
    join pg_namespace n on n.oid = c.relnamespace
    where n.nspname = 'public'
      and c.relname = 'public_summaries_v'
      and c.relkind = 'v'
  ) then
    execute 'alter view public.public_summaries_v set (security_invoker = true)';
  end if;
end $$;

-- 2) Enable RLS on status_allowed and allow read-only access.
alter table public.status_allowed enable row level security;

drop policy if exists "status_allowed_read" on public.status_allowed;
create policy "status_allowed_read"
  on public.status_allowed
  for select
  to anon, authenticated
  using (true);

