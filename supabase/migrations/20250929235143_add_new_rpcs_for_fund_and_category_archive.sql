-- Archive category
create or replace function app_cat_archive(p_id uuid)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  before_row categories;
  after_row  categories;
  v_org uuid; v_user uuid := auth.uid();
begin
  select * into before_row from categories where id = p_id for update;
  if not found then raise exception 'not found'; end if;

  v_org := before_row.org_id;
  if not app_is_org_role(v_user, v_org, array['Owner','Admin','Treasurer']) then
    raise exception 'not authorized';
  end if;

  perform set_config('app.audit_suppress','1', true);

  update categories
     set archived_at = now()
   where id = p_id
   returning * into after_row;

  perform set_config('app.audit_suppress', null, true);

  perform app_write_audit(
    v_org, 'archive', 'categories', p_id,
    to_jsonb(before_row), to_jsonb(after_row)
  );
end;
$$;

-- Restore archived category
create or replace function app_cat_restore(p_id uuid)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  before_row categories;
  after_row  categories;
  v_org uuid; v_user uuid := auth.uid();
begin
  select * into before_row from categories where id = p_id for update;
  if not found then raise exception 'not found'; end if;

  v_org := before_row.org_id;
  if not app_is_org_role(v_user, v_org, array['Owner','Admin','Treasurer']) then
    raise exception 'not authorized';
  end if;

  perform set_config('app.audit_suppress','1', true);

  update categories
     set archived_at = null
   where id = p_id
   returning * into after_row;

  perform set_config('app.audit_suppress', null, true);

  perform app_write_audit(
    v_org, 'restore', 'categories', p_id,
    to_jsonb(before_row), to_jsonb(after_row)
  );
end;
$$;


-- Archive fund
create or replace function app_fund_archive(p_id uuid)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  before_row funds;
  after_row  funds;
  v_org uuid; v_user uuid := auth.uid();
begin
  select * into before_row from funds where id = p_id for update;
  if not found then raise exception 'not found'; end if;

  v_org := before_row.org_id;
  if not app_is_org_role(v_user, v_org, array['Owner','Admin','Treasurer']) then
    raise exception 'not authorized';
  end if;

  perform set_config('app.audit_suppress','1', true);

  update funds
     set archived_at = now()
   where id = p_id
   returning * into after_row;

  perform set_config('app.audit_suppress', null, true);

  perform app_write_audit(
    v_org, 'archive', 'funds', p_id,
    to_jsonb(before_row), to_jsonb(after_row)
  );
end;
$$;

-- Restore archived category
create or replace function app_fund_restore(p_id uuid)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  before_row funds;
  after_row  funds;
  v_org uuid; v_user uuid := auth.uid();
begin
  select * into before_row from funds where id = p_id for update;
  if not found then raise exception 'not found'; end if;

  v_org := before_row.org_id;
  if not app_is_org_role(v_user, v_org, array['Owner','Admin','Treasurer']) then
    raise exception 'not authorized';
  end if;

  perform set_config('app.audit_suppress','1', true);

  update funds
     set archived_at = null
   where id = p_id
   returning * into after_row;

  perform set_config('app.audit_suppress', null, true);

  perform app_write_audit(
    v_org, 'restore', 'funds', p_id,
    to_jsonb(before_row), to_jsonb(after_row)
  );
end;
$$;

grant execute on function app_cat_archive(uuid) to authenticated;
grant execute on function app_cat_restore(uuid) to authenticated;
grant execute on function app_fund_archive(uuid) to authenticated;
grant execute on function app_fund_restore(uuid) to authenticated;
