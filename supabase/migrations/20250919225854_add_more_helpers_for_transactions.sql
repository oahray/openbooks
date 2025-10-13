-- =========
-- Secure RPCs for status transitions & soft delete
-- =========
-- Move to review
create or replace function app_tx_submit(tx_id uuid)
returns transactions
language plpgsql
security definer
set search_path = public
as $$
declare
  before_tx transactions;
  after_tx  transactions;
  v_org uuid; v_user uuid := auth.uid();
begin
  select * into before_tx from transactions where id = tx_id for update;
  if not found then raise exception 'transaction not found'; end if;

  v_org := before_tx.org_id;
  if not app_is_org_role(v_user, v_org, array['Owner','Admin','Treasurer']) then
    raise exception 'not authorized';
  end if;
  if before_tx.status <> 'draft' then
    raise exception 'only draft can be submitted';
  end if;

  perform set_config('app.audit_suppress','1', true);

  update transactions
     set status = 'review'
   where id = tx_id
   returning * into after_tx;

  perform set_config('app.audit_suppress', null, true);

  perform app_write_audit(
    v_org, 'request_review', 'transactions', tx_id,
    to_jsonb(before_tx), to_jsonb(after_tx)
  );
  return after_tx;
end;
$$;

-- Approve transaction
create or replace function app_tx_approve(tx_id uuid)
returns transactions
language plpgsql
security definer
set search_path = public
as $$
declare
  before_tx transactions;
  after_tx  transactions;
  v_org     uuid;
  v_user    uuid := auth.uid();
begin
  -- lock the row to avoid race conditions
  select * into before_tx
  from transactions
  where id = tx_id
  for update;

  if not found then
    raise exception 'transaction not found';
  end if;

  v_org := before_tx.org_id;

  if not app_is_org_role(v_user, v_org, array['Owner','Admin','Treasurer']) then
    raise exception 'not authorized';
  end if;

  if before_tx.status not in ('draft','review') then
    raise exception 'only draft/review can be approved';
  end if;

  -- Suppress the generic UPDATE audit; we will write a custom 'approve' event
  perform set_config('app.audit_suppress','1', true);

  update transactions
     set status = 'approved',
         approved_by = v_user,
         approved_at = now()
   where id = tx_id
   returning * into after_tx;

  -- Clear the flag for safety
  perform set_config('app.audit_suppress', null, true);

  perform app_write_audit(
    v_org,
    'approve',
    'transactions',
    tx_id,
    to_jsonb(before_tx),
    to_jsonb(after_tx)
  );

  return after_tx;
end;
$$;


-- Return transaction to draft
create or replace function app_tx_return(tx_id uuid, p_note text)
returns transactions
language plpgsql
security definer
set search_path = public
as $$
declare
  before_tx transactions;
  after_tx  transactions;
  v_org uuid; v_user uuid := auth.uid();
begin
  select * into before_tx from transactions where id = tx_id for update;
  if not found then raise exception 'transaction not found'; end if;

  v_org := before_tx.org_id;
  if not app_is_org_role(v_user, v_org, array['Owner','Admin','Treasurer']) then
    raise exception 'not authorized';
  end if;
  if before_tx.status <> 'review' then
    raise exception 'only review can be returned to draft';
  end if;

  perform set_config('app.audit_suppress','1', true);

  update transactions
     set status = 'draft',
         memo = coalesce(memo,'') || case when p_note is not null then ' [RETURN NOTE: '||p_note||']' else '' end
   where id = tx_id
   returning * into after_tx;

  perform set_config('app.audit_suppress', null, true);

  perform app_write_audit(
    v_org, 'return_to_draft', 'transactions', tx_id,
    to_jsonb(before_tx), to_jsonb(after_tx)
  );
  return after_tx;
end;
$$;

-- Void (soft delete)
create or replace function app_tx_void(tx_id uuid)
returns transactions
language plpgsql
security definer
set search_path = public
as $$
declare
  before_tx transactions;
  after_tx  transactions;
  v_org uuid; v_user uuid := auth.uid();
begin
  select * into before_tx from transactions where id = tx_id for update;
  if not found then raise exception 'transaction not found'; end if;

  v_org := before_tx.org_id;
  if not app_is_org_role(v_user, v_org, array['Owner','Admin','Treasurer']) then
    raise exception 'not authorized';
  end if;
  if before_tx.voided_at is not null then
    raise exception 'already voided';
  end if;

  perform set_config('app.audit_suppress','1', true);

  update transactions
     set voided_at = now(), voided_by = v_user
   where id = tx_id
   returning * into after_tx;

  perform set_config('app.audit_suppress', null, true);

  perform app_write_audit(
    v_org, 'void', 'transactions', tx_id,
    to_jsonb(before_tx), to_jsonb(after_tx)
  );
  return after_tx;
end;
$$;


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
       (new.amount_txn_cents <> old.amount_txn_cents) or
       (new.txn_currency <> old.txn_currency) or
       (new.fx_rate <> old.fx_rate) or
       (new.amount_base_cents <> old.amount_base_cents) or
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
    new.review_requested_at := now();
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
