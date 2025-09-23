-- =========
-- 3) Transaction & audit triggers
-- =========
-- Attach triggers to transactions
create trigger tx_set_amount_base_bi
before insert or update of amount_txn_cents, txn_currency, fx_rate_to_base, org_id
on transactions
for each row
execute function trg_txn_set_amount_base();

create trigger tx_audit_ins
after insert on transactions
for each row execute function trg_write_audit('insert');

create trigger trg_tx_transition
before update on transactions
for each row execute function tx_validate_transition();

create trigger trg_tx_set_updated
after update on transactions
for each row execute function set_updated_at();

create trigger tx_audit_upd
after update on transactions
for each row execute function trg_write_audit('update');

create trigger tx_audit_del
after delete on transactions
for each row execute function trg_write_audit('delete');

-- Optional: audit for other tables (lightweight)
create trigger funds_audit_ins after insert on funds for each row execute function trg_write_audit('insert');
create trigger funds_audit_upd after update on funds for each row execute function trg_write_audit('update');
create trigger categories_audit_ins after insert on categories for each row execute function trg_write_audit('insert');
create trigger categories_audit_upd after update on categories for each row execute function trg_write_audit('update');

