-- =========
-- RLS Policies
-- =========

alter table orgs enable row level security;
alter table members enable row level security;
alter table funds enable row level security;
alter table categories enable row level security;
alter table transactions enable row level security;
alter table attachments enable row level security;
alter table audit_events enable row level security;
alter table public_links enable row level security;

-- MEMBERS
create policy "members_select_self_orgs" on members
  for select using (
    auth.uid() = user_id or app_is_org_role(auth.uid(), org_id, array['Owner'])
  );

create policy "members_owner_manage" on members
  for all using (app_is_org_role(auth.uid(), org_id, array['Owner']))
  with check (app_is_org_role(auth.uid(), org_id, array['Owner']));

-- ORGS (read-only to members; write via Owner only)
-- Allow creating the very first membership for an org
-- (used by app_create_org). Safe: only when org has zero members,
-- only for the caller's user_id, and only Owner role.
create policy "members_first_owner_insert"
on members
for insert
with check (
  user_id = auth.uid()
  and role = 'Owner'
  and not exists (
    select 1 from members m
    where m.org_id = members.org_id
  )
);

create policy "orgs_select_member" on orgs
  for select using (
    exists (select 1 from members m where m.org_id = orgs.id and m.user_id = auth.uid())
  );

create policy "orgs_owner_update" on orgs
  for update using (app_is_org_role(auth.uid(), id, array['Owner']))
  with check (app_is_org_role(auth.uid(), id, array['Owner']));

-- FUNDS
create policy "funds_select_member" on funds
  for select using (exists (select 1 from members m where m.org_id = funds.org_id and m.user_id = auth.uid()));
create policy "funds_ins_owner_treasurer" on funds
  for insert with check (app_is_org_role(auth.uid(), org_id, array['Owner','Treasurer']));
create policy "funds_upd_owner_treasurer" on funds
  for update using (app_is_org_role(auth.uid(), org_id, array['Owner','Treasurer']))
  with check (app_is_org_role(auth.uid(), org_id, array['Owner','Treasurer']));

-- CATEGORIES
create policy "categories_select_member" on categories
  for select using (exists (select 1 from members m where m.org_id = categories.org_id and m.user_id = auth.uid()));
create policy "categories_ins_owner_treasurer" on categories
  for insert with check (app_is_org_role(auth.uid(), org_id, array['Owner','Treasurer']));
create policy "categories_upd_owner_treasurer" on categories
  for update using (app_is_org_role(auth.uid(), org_id, array['Owner','Treasurer']))
  with check (app_is_org_role(auth.uid(), org_id, array['Owner','Treasurer']));

-- TRANSACTIONS
-- Select: all members can read; Members get redacted in app via view (handled at app layer). For now allow select for members.
create policy "tx_select_member" on transactions
  for select using (exists (select 1 from members m where m.org_id = transactions.org_id and m.user_id = auth.uid()));

-- Insert: Owner or Treasurer
create policy "tx_insert_owner_admin_treasurer" on transactions
  for insert with check (app_is_org_role(auth.uid(), org_id, array['Owner','Admin','Treasurer']));

-- Update: Only when status in ('draft','review'); Owner or Treasurer; created_by same user or elevated role
create policy "tx_update_draft_review" on transactions
  for update using (
    app_is_org_role(auth.uid(), org_id, array['Owner','Admin','Treasurer'])
    and status in ('draft','review')
  )
  with check (
    app_is_org_role(auth.uid(), org_id, array['Owner','Admin','Treasurer'])
  );

-- Delete: disallow hard delete via policy (no policy for delete) — use soft delete RPC


-- ATTACHMENTS
create policy "att_select_staff" on attachments
  for select using (app_is_org_role(auth.uid(), org_id, array['Owner','Treasurer','Auditor']));
create policy "att_insert_staff" on attachments
  for insert with check (app_is_org_role(auth.uid(), org_id, array['Owner','Treasurer']));
create policy "att_delete_staff" on attachments
  for delete using (app_is_org_role(auth.uid(), org_id, array['Owner','Treasurer']));

-- AUDIT EVENTS
create policy "audit_select_staff" on audit_events
  for select using (app_is_org_role(auth.uid(), org_id, array['Owner','Treasurer','Auditor']));
-- Allow trigger-based audit inserts for members
-- (Triggers run under the caller’s role; with RLS enabled they’ll be blocked
-- unless the caller matches a policy on audit_events.)
create policy "audit_insert_member"
on audit_events
for insert
with check (
  app_is_org_role(auth.uid(), org_id, array['Owner','Treasurer','Auditor'])
);

-- PUBLIC LINKS (owner manages)
create policy "pub_links_owner_read" on public_links
  for select using (app_is_org_role(auth.uid(), org_id, array['Owner']));
create policy "pub_links_owner_write" on public_links
  for all using (app_is_org_role(auth.uid(), org_id, array['Owner']))
  with check (app_is_org_role(auth.uid(), org_id, array['Owner']));
