alter table transactions
  add column if not exists amount_txn numeric(14,2)
    generated always as (amount_txn_cents::numeric / 100.0) stored,
  add column if not exists amount_base numeric(14,2)
    generated always as (amount_base_cents::numeric / 100.0) stored;