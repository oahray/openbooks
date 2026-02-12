-- Early access waitlist: store emails from landing page signup.
-- Inserts are done server-side via API (service role or authenticated), not by anon.

create table if not exists public.early_access_signups (
  id uuid primary key default gen_random_uuid(),
  email text not null,
  created_at timestamptz not null default now(),
  constraint early_access_signups_email_unique unique (email)
);

create index if not exists idx_early_access_signups_created_at
  on public.early_access_signups (created_at desc);

comment on table public.early_access_signups is 'Emails collected from the landing page early access / waitlist form.';

alter table public.early_access_signups enable row level security;

-- No policies: only service role (API server-side) can insert/select. Anon and authenticated cannot access.
