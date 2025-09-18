-- OpenBooks — Initial Supabase Migration (P0)
-- Safe to run on a fresh Supabase project.
-- Includes: schema, RLS policies, helper functions, triggers, and public view.

-- Extensions
create extension if not exists pgcrypto;  -- for gen_random_uuid

-- Transaction status as a CHECK instead of enum for easier migration changes
create table if not exists status_allowed (
  v text primary key
);
insert into status_allowed (v) values ('draft'), ('review'), ('approved')
  on conflict do nothing;

-- =========
-- 1) Core tables
-- =========

create table if not exists orgs (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  base_currency text not null check (char_length(base_currency) = 3),
  settings_json jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

create table if not exists members (
  id uuid primary key default gen_random_uuid(),
  org_id uuid not null references orgs(id) on delete cascade,
  user_id uuid not null, -- references auth.users(id) implicitly in RLS
  role text not null check (role in ('Owner','Treasurer','Auditor','Member')),
  invited_at timestamptz default now(),
  accepted_at timestamptz,
  unique (org_id, user_id)
);

create table if not exists funds (
  id uuid primary key default gen_random_uuid(),
  org_id uuid not null references orgs(id) on delete cascade,
  name text not null,
  code text,
  opening_balance_base_cents bigint not null default 0,
  created_by uuid not null,
  created_at timestamptz not null default now()
);

create table if not exists categories (
  id uuid primary key default gen_random_uuid(),
  org_id uuid not null references orgs(id) on delete cascade,
  type text not null check (type in ('income','expense')),
  name text not null,
  created_by uuid not null,
  created_at timestamptz not null default now()
);

create table if not exists transactions (
  id uuid primary key default gen_random_uuid(),
  org_id uuid not null references orgs(id) on delete cascade,
  fund_id uuid not null references funds(id) on delete restrict,
  category_id uuid not null references categories(id) on delete restrict,
  date date not null,
  status text not null references status_allowed(v),
  amount_txn_cents bigint not null,
  txn_currency text not null check (char_length(txn_currency) = 3),
  fx_rate_to_base numeric(18,6) not null default 1,
  amount_base_cents bigint not null,
  counterparty text,
  memo text,
  created_by uuid not null,
  submitted_by uuid,
  approved_by uuid,
  created_at timestamptz not null default now(),
  approved_at timestamptz,
  deleted_at timestamptz
);

create table if not exists attachments (
  id uuid primary key default gen_random_uuid(),
  org_id uuid not null references orgs(id) on delete cascade,
  transaction_id uuid not null references transactions(id) on delete cascade,
  storage_path text not null,
  meta_json jsonb not null default '{}'::jsonb,
  created_by uuid not null,
  created_at timestamptz not null default now()
);

create table if not exists audit_events (
  id uuid primary key default gen_random_uuid(),
  org_id uuid not null references orgs(id) on delete cascade,
  actor_id uuid,
  entity_table text not null,
  entity_id uuid not null,
  action text not null, -- insert|update|delete|approve|return
  before_json jsonb,
  after_json jsonb,
  created_at timestamptz not null default now()
);

create table if not exists public_links (
  id uuid primary key default gen_random_uuid(),
  org_id uuid not null references orgs(id) on delete cascade,
  token uuid not null default gen_random_uuid(),
  enabled boolean not null default false,
  config_json jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  unique (token)
);

-- =========
-- 2) Types & helpers
-- =========
-- Helper: check if a user has one of the roles in an org
create or replace function app_is_org_role(p_user uuid, p_org uuid, p_roles text[])
returns boolean
language sql
stable
as $$
  select exists (
    select 1 from members m
    where m.user_id = p_user and m.org_id = p_org and m.role = any(p_roles)
  );
$$;

-- =========
-- 3) Amount & audit triggers
-- =========

-- Calculate base amount and normalize fx
create or replace function trg_txn_set_amount_base()
returns trigger
language plpgsql
as $$
begin
  if new.txn_currency is null then
    raise exception 'txn_currency cannot be null';
  end if;

  if new.org_id is null then
    raise exception 'org_id required';
  end if;

  -- If currency equals base currency, force fx=1
  if exists (select 1 from orgs o where o.id = new.org_id and upper(o.base_currency) = upper(new.txn_currency)) then
    new.fx_rate_to_base := 1;
  end if;

  new.amount_base_cents := round((new.amount_txn_cents * new.fx_rate_to_base))::bigint;
  return new;
end;
$$;

create or replace function trg_write_audit()
returns trigger
language plpgsql
as $$
begin
  insert into audit_events(org_id, actor_id, entity_table, entity_id, action, before_json, after_json)
  values (
    coalesce(new.org_id, old.org_id),
    auth.uid(),
    TG_TABLE_NAME,
    coalesce(new.id, old.id),
    TG_ARGV[0],
    to_jsonb(old),
    to_jsonb(new)
  );
  return coalesce(new, old);
end;
$$;

-- Attach triggers to transactions
create trigger tx_set_amount_base_bi
before insert or update of amount_txn_cents, txn_currency, fx_rate_to_base, org_id
on transactions
for each row
execute function trg_txn_set_amount_base();

create trigger tx_audit_ins
after insert on transactions
for each row execute function trg_write_audit('insert');

create trigger tx_audit_upd
after update on transactions
for each row execute function trg_write_audit('update');

create trigger tx_audit_del
after delete on transactions
for each row execute function trg_write_audit('delete');

-- Optional: audit for other tables (lightweight)
create trigger funds_audit_ins after insert on funds for each row execute function trg_write_audit('insert');
create trigger funds_audit_upd after update on funds for each row execute function trg_write_audit('update');
create trigger categories_audit_ins after insert on categories for each row execute function trg_write_audit('insert');
create trigger categories_audit_upd after update on categories for each row execute function trg_write_audit('update');

-- =========
-- 4) RLS Policies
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
create policy "tx_insert_owner_treasurer" on transactions
  for insert with check (app_is_org_role(auth.uid(), org_id, array['Owner','Treasurer']));

-- Update: Only when status in ('draft','review'); Owner or Treasurer; created_by same user or elevated role
create policy "tx_update_draft_review" on transactions
  for update using (
    app_is_org_role(auth.uid(), org_id, array['Owner','Treasurer'])
    and status in ('draft','review')
  )
  with check (
    app_is_org_role(auth.uid(), org_id, array['Owner','Treasurer'])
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
-- No insert/update/delete via client; only by trigger

-- PUBLIC LINKS (owner manages)
create policy "pub_links_owner_read" on public_links
  for select using (app_is_org_role(auth.uid(), org_id, array['Owner']));
create policy "pub_links_owner_write" on public_links
  for all using (app_is_org_role(auth.uid(), org_id, array['Owner']))
  with check (app_is_org_role(auth.uid(), org_id, array['Owner']));

-- =========
-- 5) Secure RPCs for status transitions & soft delete
-- =========

-- Approve transaction
create or replace function rpc_tx_approve(p_tx uuid)
returns transactions
language plpgsql
security definer
set search_path = public
as $$
declare
  v_tx transactions;
  v_org uuid;
  v_user uuid := auth.uid();
begin
  select * into v_tx from transactions where id = p_tx for update;
  if not found then raise exception 'transaction not found'; end if;
  v_org := v_tx.org_id;

  if not app_is_org_role(v_user, v_org, array['Owner','Treasurer']) then
    raise exception 'not authorized';
  end if;
  if v_tx.status not in ('draft','review') then
    raise exception 'only draft/review can be approved';
  end if;

  update transactions
  set status = 'approved', approved_by = v_user, approved_at = now()
  where id = p_tx
  returning * into v_tx;

  perform trg_write_audit('approve') from (select null) as t; -- no-op to satisfy call path
  return v_tx;
end;
$$;

-- Return to draft with optional note (store note in memo suffix)
create or replace function rpc_tx_return(p_tx uuid, p_note text default null)
returns transactions
language plpgsql
security definer
set search_path = public
as $$
declare
  v_tx transactions;
  v_org uuid;
  v_user uuid := auth.uid();
begin
  select * into v_tx from transactions where id = p_tx for update;
  if not found then raise exception 'transaction not found'; end if;
  v_org := v_tx.org_id;

  if not app_is_org_role(v_user, v_org, array['Owner','Treasurer']) then
    raise exception 'not authorized';
  end if;
  if v_tx.status not in ('draft','review') then
    raise exception 'only draft/review can be returned';
  end if;

  update transactions
  set status = 'draft', memo = coalesce(memo,'') || case when p_note is not null then ' [RETURN NOTE: '||p_note||']' else '' end
  where id = p_tx
  returning * into v_tx;

  perform trg_write_audit('return') from (select null) as t;
  return v_tx;
end;
$$;

-- Soft delete
create or replace function rpc_tx_soft_delete(p_tx uuid)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  v_org uuid;
  v_user uuid := auth.uid();
  v_status text;
begin
  select org_id, status into v_org, v_status from transactions where id = p_tx for update;
  if not found then raise exception 'transaction not found'; end if;
  if not app_is_org_role(v_user, v_org, array['Owner','Treasurer']) then
    raise exception 'not authorized';
  end if;
  if v_status = 'approved' then
    raise exception 'approved transactions cannot be deleted; create a reversing entry instead';
  end if;

  update transactions set deleted_at = now() where id = p_tx;
  perform trg_write_audit('delete') from (select null) as t;
end;
$$;

-- =========
-- 6) Public summaries view & resolver
-- =========

-- Aggregated, redacted view (base currency sums only)
create or replace view public_summaries_v as
select
  t.org_id,
  date_trunc('day', t.date)::date as day,
  c.type as txn_type,
  c.name as category,
  sum(t.amount_base_cents) as amount_base_cents
from transactions t
join categories c on c.id = t.category_id
where t.status = 'approved' and t.deleted_at is null
group by 1,2,3,4;

-- Resolver by token (for Edge Function or SQL RPC)
create or replace function rpc_public_summaries_by_token(p_token uuid)
returns table(day date, txn_type text, category text, amount_base_cents bigint)
language sql
stable
security definer
set search_path = public
as $$
  select s.day, s.txn_type, s.category, s.amount_base_cents
  from public_summaries_v s
  where exists (
    select 1 from public_links pl
    where pl.org_id = s.org_id and pl.enabled = true and pl.token = p_token
  )
  order by s.day desc
$$;

-- =========
-- 7) Indexes
-- =========
create index if not exists idx_members_org_user on members(org_id, user_id);
create index if not exists idx_tx_org_date on transactions(org_id, date);
create index if not exists idx_tx_status on transactions(status);
create index if not exists idx_att_tx on attachments(transaction_id);
create index if not exists idx_audit_org_time on audit_events(org_id, created_at);

-- =========
-- 8) RLS enablement note for anon
-- =========
-- Ensure anon key only selects via RLS; privileged RPCs should be called from server code or with service role.
-- Storage bucket policies for receipts are configured in Supabase Storage (not in SQL here).
