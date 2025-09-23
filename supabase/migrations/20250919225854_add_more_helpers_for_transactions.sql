-- =========
-- Secure RPCs for status transitions & soft delete
-- =========
-- Move to review
create or replace function app_tx_submit(p_id uuid)
returns void language plpgsql security invoker as $$
begin
  update transactions
    set status = 'review'
  where id = p_id
    and org_id in (select org_id from members where user_id = auth.uid())
    and status = 'draft';
end $$;

-- Approve transaction
create or replace function app_tx_approve(p_tx uuid)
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

  if not app_is_org_role(v_user, v_org, array['Owner','Admin','Treasurer']) then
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
create or replace function app_tx_return(p_tx uuid, p_note text default null)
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

-- Void (soft delete)
create or replace function app_tx_void(p_id uuid)
returns void language plpgsql security invoker as $$
begin
  if not app_is_org_role(auth.uid(),
      (select org_id from transactions where id = p_id),
      array['Owner','Treasurer']) then
    raise exception 'Not allowed';
  end if;

  update transactions
     set voided_at = now()
   where id = p_id
     and voided_at is null;

  perform trg_write_audit('void') from (select null) as t;
end $$;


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

-- Prevent illegal status transitions and side-effect timestamps
create or replace function tx_validate_transition()
returns trigger language plpgsql as $$
declare
  was tx_status := coalesce(old.status, 'draft');
  will tx_status := new.status;
begin
  -- immutable fields once approved
  if old.status = 'approved' and row(new.*) is distinct from row(old.*) then
    -- allow only timestamps to be filled (no content edits)
    if (new.status <> 'approved') or
       (new.amount <> old.amount) or
       (new.currency <> old.currency) or
       (new.fx_rate <> old.fx_rate) or
       (new.amount_base <> old.amount_base) or
       (new.description is distinct from old.description) or
       (new.fund_id <> old.fund_id) or
       (new.category_id <> old.category_id)
    then
      raise exception 'Approved transactions are immutable';
    end if;
  end if;

  -- status flow: draft -> review -> approved (no skipping forward; can move review->draft)
  if was = 'draft' and will not in ('draft','review') then
    raise exception 'Invalid transition: draft -> %', will;
  end if;

  if was = 'review' and will not in ('draft','review','approved') then
    raise exception 'Invalid transition: review -> %', will;
  end if;

  if was = 'approved' and will <> 'approved' then
    raise exception 'Invalid transition: approved -> %', will;
  end if;

  -- stamp transition times
  if was <> 'review' and will = 'review' then
    new.reviewed_at := now();
  end if;
  if was <> 'approved' and will = 'approved' then
    new.approved_at := now();
  end if;

  return new;
end $$;


-- =========
-- Public summaries view & resolver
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
where t.status = 'approved' and t.voided_at is null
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

grant execute on function app_tx_submit(uuid)  to authenticated;
grant execute on function app_tx_approve(uuid) to authenticated;
grant execute on function app_tx_return(uuid, text) to authenticated;
grant execute on function app_tx_void(uuid)    to authenticated;
