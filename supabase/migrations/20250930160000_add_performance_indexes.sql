-- OpenBooks — Performance indexes
-- These indexes align with the most common query patterns in the app
-- (transactions listing, attachments counts, and activity/audit views).

-- 1) Transactions: listings, filters, pagination
-- Used by /app/transactions and reports, which filter by org, status, voided_at
-- and order/paginate by created_at.
create index if not exists idx_tx_org_status_voided_created
  on transactions (org_id, status, voided_at, created_at desc);

-- 2) Attachments: per-transaction counts within an org
-- Used by the transactions list to count receipts per tx; we only care about
-- non-deleted attachments, so a partial composite index keeps it small.
create index if not exists idx_att_org_tx_not_deleted
  on attachments (org_id, tx_id)
  where deleted_at is null;

-- 3) Audit events (Activity): org-scoped activity feeds
-- /app/activity filters by org, optionally by action/entity_type, and orders
-- by created_at desc. These composite indexes speed up those filtered scans.
create index if not exists idx_audit_org_action_created
  on audit_events (org_id, action, created_at desc);

create index if not exists idx_audit_org_entity_type_created
  on audit_events (org_id, entity_type, created_at desc);

