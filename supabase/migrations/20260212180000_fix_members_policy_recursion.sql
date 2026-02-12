-- Fix infinite recursion in members RLS: the policy was querying members
-- inside the policy, which re-triggered the same policy.
-- Use a SECURITY DEFINER function so the membership check bypasses RLS.

create or replace function app_is_org_member(p_user_id uuid, p_org_id uuid)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from members m
    where m.org_id = p_org_id and m.user_id = p_user_id
  );
$$;

drop policy if exists "members_select_org_members" on members;

create policy "members_select_org_members" on members
  for select using (app_is_org_member(auth.uid(), org_id));
