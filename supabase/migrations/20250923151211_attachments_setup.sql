-- Ensure org_id on attachments matches transaction org_id via a trigger
create or replace function att_set_org_from_tx()
returns trigger language plpgsql as $$
begin
  if new.tx_id is not null then
    select org_id into new.org_id from transactions where id = new.tx_id;
  end if;
  return new;
end $$;

create trigger trg_att_org before insert or update on attachments
for each row execute function att_set_org_from_tx();