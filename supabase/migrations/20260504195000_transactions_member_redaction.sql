-- Redact transaction fields for Member role at the DB layer.
-- Strategy:
-- - Create a read-only view that nulls memo + audit-specific columns for Members.
-- - Revoke direct SELECT on the underlying table from API roles so clients can't bypass the view.

create or replace view transactions_v as
select
  t.id,
  t.org_id,
  t.fund_id,
  t.category_id,
  t.date,
  t.status,
  t.amount_txn_cents,
  t.txn_currency,
  t.fx_rate_to_base,
  t.amount_base_cents,
  t.counterparty,
  case
    when app_is_org_role(auth.uid(), t.org_id, array['Owner','Admin','Treasurer','Auditor'])
      then t.memo
    else null
  end as memo,
  t.created_at,
  t.updated_at,
  case
    when app_is_org_role(auth.uid(), t.org_id, array['Owner','Admin','Treasurer','Auditor'])
      then t.created_by
    else null
  end as created_by,
  case
    when app_is_org_role(auth.uid(), t.org_id, array['Owner','Admin','Treasurer','Auditor'])
      then t.review_requested_at
    else null
  end as review_requested_at,
  case
    when app_is_org_role(auth.uid(), t.org_id, array['Owner','Admin','Treasurer','Auditor'])
      then t.reviewed_by
    else null
  end as reviewed_by,
  case
    when app_is_org_role(auth.uid(), t.org_id, array['Owner','Admin','Treasurer','Auditor'])
      then t.approved_at
    else null
  end as approved_at,
  case
    when app_is_org_role(auth.uid(), t.org_id, array['Owner','Admin','Treasurer','Auditor'])
      then t.approved_by
    else null
  end as approved_by,
  case
    when app_is_org_role(auth.uid(), t.org_id, array['Owner','Admin','Treasurer','Auditor'])
      then t.voided_at
    else null
  end as voided_at,
  case
    when app_is_org_role(auth.uid(), t.org_id, array['Owner','Admin','Treasurer','Auditor'])
      then t.voided_by
    else null
  end as voided_by
from transactions t;

-- Prevent direct reads from bypassing the redaction view.
revoke select on table transactions from anon;
revoke select on table transactions from authenticated;

grant select on table transactions_v to authenticated;
