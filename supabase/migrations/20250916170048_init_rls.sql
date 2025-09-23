-- OpenBooks — Initial Supabase Migration (P0)
-- Safe to run on a fresh Supabase project.
-- Includes: schema, RLS policies, helper functions, triggers, and public view.

-- Extensions
create extension if not exists pgcrypto;

create type tx_status as enum ('draft','review','approved');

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
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  is_public boolean default false,
  archived_at timestamptz
);

create table if not exists members (
  id uuid primary key default gen_random_uuid(),
  org_id uuid not null references orgs(id) on delete cascade,
  user_id uuid not null references auth.users(id),
  role text not null check (role in ('Owner', 'Admin','Treasurer','Auditor','Member')),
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
  created_by uuid not null references auth.users(id),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  archived_at timestamptz,
  archived_by uuid references auth.users(id)
);

create table if not exists categories (
  id uuid primary key default gen_random_uuid(),
  org_id uuid not null references orgs(id) on delete cascade,
  type text not null check (type in ('income','expense')),
  name text not null,
  created_by uuid not null references auth.users(id),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  archived_at timestamptz,
  archived_by uuid references auth.users(id)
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
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  created_by uuid not null references auth.users(id),
  submitted_by uuid,
  approved_at timestamptz,
  approved_by uuid references auth.users(id),
  voided_at timestamptz,
  voided_by uuid references auth.users(id)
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
  action text not null, -- insert|update|delete|approve|return|void|archive|restore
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
  updated_at timestamptz not null default now(),
  unique (token)
);


-- =========
-- 7) Indexes
-- =========
-- Memberships
create index if not exists idx_members_org_user on members(org_id, user_id);

-- transctions
create index if not exists idx_tx_org_date on transactions(org_id, date);
create index if not exists idx_tx_org_created_at on transactions(org_id, created_at desc);
create index if not exists idx_tx_org_status on transactions(org_id, status);
create index if not exists idx_tx_fund on transactions(fund_id);
create index if not exists idx_tx_category on transactions(category_id);

-- attachments
create index if not exists idx_att_tx on attachments(transaction_id);

-- audit events
create index if not exists idx_audit_org_time on audit_events(org_id, created_at);

-- =========
-- 8) RLS enablement note for anon
-- =========
-- Ensure anon key only selects via RLS; privileged RPCs should be called from server code or with service role.
-- Storage bucket policies for receipts are configured in Supabase Storage (not in SQL here).
