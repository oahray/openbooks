-- Extend app_org_members_list to support simple pagination via offset/limit.
-- Existing calls that only pass p_org_id continue to work via defaults.

create or replace function app_org_members_list(
  p_org_id uuid,
  p_offset integer default 0,
  p_limit integer default 50
)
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
  if not app_is_org_member(auth.uid(), p_org_id) then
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
  order by (m.role = 'Owner') desc, m.accepted_at asc nulls last
  offset greatest(p_offset, 0)
  limit case when p_limit <= 0 then 50 else least(p_limit, 200) end;
end
$$;

grant execute on function app_org_members_list(uuid, integer, integer) to authenticated;

