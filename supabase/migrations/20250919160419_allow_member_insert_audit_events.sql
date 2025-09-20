-- 1) Soft-delete columns
alter table funds add column if not exists archived_at timestamptz;
alter table categories add column if not exists archived_at timestamptz;

-- 2) Show only active rows by default (optional, keeps flexibility)
-- You can create views later; for now we’ll filter at the app layer.

-- 3) Allow trigger-based audit inserts for members
-- (Triggers run under the caller’s role; with RLS enabled they’ll be blocked
-- unless the caller matches a policy on audit_events.)
create policy "audit_insert_member"
on audit_events
for insert
with check (
  app_is_org_role(auth.uid(), org_id, array['Owner','Treasurer','Auditor'])
);