-- Peek: allow unauthenticated callers with a valid token to see email + org name only.
-- Used by accept-invite page to show "Create account" / "Sign in" with context.
create or replace function app_invite_peek(p_token uuid)
returns table (email text, org_name text)
language sql
stable
security definer
set search_path = public
as $$
  select i.email, o.name
  from org_invites i
  join orgs o on o.id = i.org_id
  where i.token = p_token
    and i.accepted_at is null
    and i.expires_at > now();
$$;

-- No grant to anon; only server (service role) will call this via API.

-- Pending invites for the current user (email match). Authenticated only.
create or replace function app_my_pending_invites()
returns table (
  invite_id uuid,
  org_id uuid,
  org_name text,
  token uuid,
  role text,
  expires_at timestamptz
)
language sql
stable
security definer
set search_path = public
as $$
  select
    i.id,
    i.org_id,
    o.name,
    i.token,
    i.role,
    i.expires_at
  from org_invites i
  join orgs o on o.id = i.org_id
  join auth.users u on lower(trim(u.email)) = lower(trim(i.email)) and u.id = auth.uid()
  where i.accepted_at is null
    and i.expires_at > now();
$$;

grant execute on function app_my_pending_invites() to authenticated;
