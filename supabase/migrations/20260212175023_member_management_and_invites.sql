-- Member management: invites table, list RPC (with last_sign_in), accept-invite RPC.
-- No email in list output; display_label for UI (e.g. "Owner", "Member abc12def").

-- Allow any org member to read the members list (for Members page). Owner already could; extend to all.
drop policy if exists "members_select_self_orgs" on members;
create policy "members_select_org_members" on members
  for select using (
    exists (select 1 from members m where m.org_id = members.org_id and m.user_id = auth.uid())
  );

-- Invites: one row per pending invite. Owner creates; user accepts (email must match).
create table if not exists org_invites (
  id uuid primary key default gen_random_uuid(),
  org_id uuid not null references orgs(id) on delete cascade,
  email text not null,
  role text not null check (role in ('Admin','Treasurer','Auditor','Member')),
  token uuid not null default gen_random_uuid() unique,
  invited_by uuid not null references auth.users(id),
  created_at timestamptz not null default now(),
  expires_at timestamptz not null default (now() + interval '7 days'),
  accepted_at timestamptz,
  unique (org_id, email)
);

create index if not exists idx_org_invites_token on org_invites(token);
create index if not exists idx_org_invites_org on org_invites(org_id);

alter table org_invites enable row level security;

create policy "org_invites_owner_all" on org_invites
  for all using (app_is_org_role(auth.uid(), org_id, array['Owner']))
  with check (app_is_org_role(auth.uid(), org_id, array['Owner']));

-- List members with last sign-in (no email). Caller must be a member of the org.
create or replace function app_org_members_list(p_org_id uuid)
returns table (
  id uuid,
  user_id uuid,
  role text,
  accepted_at timestamptz,
  last_sign_in_at timestamptz,
  display_label text
)
language plpgsql
security definer
set search_path = public
as $$
begin
  if not exists (select 1 from members m where m.org_id = p_org_id and m.user_id = auth.uid()) then
    raise exception 'Not a member of this org';
  end if;
  return query
  select
    m.id,
    m.user_id,
    m.role,
    m.accepted_at,
    u.last_sign_in_at,
    case
      when m.role = 'Owner' then 'Owner'
      when m.role = 'Admin' then 'Admin'
      when m.role = 'Treasurer' then 'Treasurer'
      when m.role = 'Auditor' then 'Auditor'
      else 'Member ' || left(m.user_id::text, 8)
    end
  from members m
  left join auth.users u on u.id = m.user_id
  where m.org_id = p_org_id
  order by (m.role = 'Owner') desc, m.accepted_at asc nulls last;
end
$$;

grant execute on function app_org_members_list(uuid) to authenticated;

-- Accept invite: current user's email must match invite; adds membership and marks invite accepted.
create or replace function app_invite_accept(p_token uuid)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_invite org_invites%rowtype;
  v_user_email text;
  v_new_id uuid;
begin
  if auth.uid() is null then
    raise exception 'Not authenticated';
  end if;
  select * into v_invite from org_invites
  where token = p_token and accepted_at is null and expires_at > now();
  if not found then
    raise exception 'Invite not found or expired';
  end if;
  select email into v_user_email from auth.users where id = auth.uid();
  if v_user_email is null or lower(trim(v_user_email)) <> lower(trim(v_invite.email)) then
    raise exception 'This invite was sent to a different email address';
  end if;
  if exists (select 1 from members where org_id = v_invite.org_id and user_id = auth.uid()) then
    raise exception 'You are already a member of this organization';
  end if;
  insert into members (org_id, user_id, role, accepted_at)
  values (v_invite.org_id, auth.uid(), v_invite.role, now())
  returning members.id into v_new_id;
  update org_invites set accepted_at = now() where id = v_invite.id;
  perform app_write_audit(
    v_invite.org_id, 'insert', 'members', v_new_id,
    null, to_jsonb(jsonb_build_object('from_invite', true, 'invite_id', v_invite.id)),
    auth.uid()
  );
  return jsonb_build_object('org_id', v_invite.org_id, 'role', v_invite.role);
end
$$;

grant execute on function app_invite_accept(uuid) to authenticated;
