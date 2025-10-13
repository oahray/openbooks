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

create or replace function app_create_org(p_name text, p_base_currency text default 'USD')
returns uuid
language plpgsql
security definer
set search_path = public
as $$
declare
  v_org_id uuid := gen_random_uuid();
begin
  if auth.uid() is null then
    raise exception 'Not authenticated';
  end if;

  insert into orgs (id, name, base_currency)
  values (v_org_id, p_name, p_base_currency);

  -- Belts & braces: ensure no members yet
  if exists (select 1 from members where org_id = v_org_id) then
    raise exception 'Org already has members';
  end if;

  insert into members (org_id, user_id, role, accepted_at)
  values (v_org_id, auth.uid(), 'Owner', now());

  return v_org_id;
end
$$;

revoke all on function app_create_org(text, text) from public;
grant execute on function app_create_org(text, text) to authenticated;


-- Returns actor email only if the requesting user is a member of the same org.
create or replace function audit_events_actor_email(a audit_events)
returns text
language sql
stable
security definer
set search_path = public
as $$
  select case
    when exists (
      select 1 from members m
      where m.org_id = a.org_id
        and m.user_id = auth.uid()
    )
    then (select u.email from auth.users u where u.id = a.actor_id)
    else null
  end
$$;

create or replace function set_updated_at()
returns trigger language plpgsql as $$
begin
  new.updated_at := now();
  return new;
end $$;

-- Write Audit helper
create or replace function app_write_audit(
  p_org_id         uuid,
  p_action         text,
  p_entity_type    text,
  p_entity_id      uuid,
  p_before_json    jsonb default null,
  p_after_json     jsonb default null,
  p_actor_id       uuid  default auth.uid()
) returns void
language sql
as $$
  insert into audit_events (org_id, actor_id, action, entity_type, entity_id, before_json, after_json, created_at)
  values (p_org_id, p_actor_id, p_action, p_entity_type, p_entity_id, p_before_json, p_after_json, now());
$$;

grant execute on function app_write_audit(uuid,text,text,uuid,jsonb,jsonb,uuid) to authenticated;

create or replace function trg_write_audit()
returns trigger
language plpgsql
set search_path = public
as $$
begin
  -- Skip if caller set the suppress flag (e.g., from an RPC doing custom audit)
  if current_setting('app.audit_suppress', true) = '1' then
    return coalesce(new, old);
  end if;

  perform app_write_audit(
    coalesce(new.org_id, old.org_id),
    coalesce(nullif(TG_ARGV[0], ''), lower(TG_OP)),
    TG_TABLE_NAME,
    coalesce(new.id, old.id),
    to_jsonb(old),
    to_jsonb(new),
    auth.uid()
  );
  return coalesce(new, old);
end;
$$;
