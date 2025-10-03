-- Private bucket
insert into storage.buckets (id, name, public)
values ('receipts', 'receipts', false)
on conflict (id) do nothing;

create or replace function app_storage_org_from_name(p_name text)
returns uuid language sql immutable as $$
  select nullif(split_part(p_name, '/', 2), '')::uuid
$$;

create or replace function app_storage_tx_from_name(p_name text)
returns uuid language sql immutable as $$
  select nullif(split_part(p_name, '/', 4), '')::uuid
$$;

-- Attachments table
create table if not exists attachments (
  id           uuid primary key default gen_random_uuid(),
  org_id       uuid not null references orgs(id) on delete cascade,
  tx_id        uuid not null references transactions(id) on delete cascade,
  bucket_id    text not null default 'receipts',
  path         text not null,                     -- storage.objects.name
  file_name    text not null,
  content_type text not null,
  size_bytes   bigint not null,
  uploaded_by  uuid not null references auth.users(id),
  uploaded_at  timestamptz not null default now(),
  deleted_at   timestamptz,
  unique (bucket_id, path)
);

create index if not exists idx_att_org on attachments(org_id);
create index if not exists idx_att_tx  on attachments(tx_id);
create index if not exists idx_att_by  on attachments(uploaded_by);

-- Consistency: org_id must match transaction; key must be org/<org>/tx/<tx>/...
create or replace function att_before_ins_upd()
returns trigger language plpgsql as $$
declare
  v_org uuid;
begin
  select org_id into v_org from transactions where id = new.tx_id;
  if v_org is null then
    raise exception 'invalid tx_id on attachments';
  end if;

  new.org_id := v_org;

  if new.bucket_id <> 'receipts' then
    raise exception 'attachments must be in receipts bucket';
  end if;

  if app_storage_org_from_name(new.path) is distinct from v_org
     or app_storage_tx_from_name(new.path) is distinct from new.tx_id then
    raise exception 'path must be org/:org_id/tx/:tx_id/... and match org_id/tx_id';
  end if;

  return new;
end $$;

create trigger trg_att_before
before insert or update on attachments
for each row execute function att_before_ins_upd();

-- RLS on attachments rows -------------------------------------------------
alter table attachments enable row level security;

-- Read: Owner/Admin/Treasurer/Auditor
create policy "att_select_staff" on attachments
  for select using (app_is_org_role(auth.uid(), org_id, array['Owner','Admin','Treasurer','Auditor']));

-- Insert: Owner/Admin/Treasurer; uploader must match auth.uid()
create policy "att_insert_staff" on attachments
  for insert with check (app_is_org_role(auth.uid(), org_id, array['Owner','Admin','Treasurer']) and uploaded_by = auth.uid());

-- Update (soft-delete etc.): Owner/Admin/Treasurer
create policy "att_update_staff" on attachments
  for update using (app_is_org_role(auth.uid(), org_id, array['Owner','Admin','Treasurer']))
  with check    (app_is_org_role(auth.uid(), org_id, array['Owner','Admin','Treasurer']));

-- Storage RLS on 'receipts' bucket ---------------------------------------
create or replace function app_is_staff_for_object(p_name text)
returns boolean language sql stable as $$
  select app_is_org_role(auth.uid(), app_storage_org_from_name(p_name), array['Owner','Admin','Treasurer','Auditor'])
$$;

create or replace function app_is_uploader_for_object(p_name text)
returns boolean language sql stable as $$
  select app_is_org_role(auth.uid(), app_storage_org_from_name(p_name), array['Owner','Admin','Treasurer'])
$$;

-- Download/view
create policy "receipts_select_staff" on storage.objects
  for select to authenticated
  using (bucket_id = 'receipts' and app_is_staff_for_object(name));

-- Upload
create policy "receipts_insert_staff" on storage.objects
  for insert to authenticated
  with check (bucket_id = 'receipts' and app_is_uploader_for_object(name) and name like 'org/%/tx/%/%');

-- Optional hard delete of blob by staff
create policy "receipts_delete_staff" on storage.objects
  for delete to authenticated
  using (bucket_id = 'receipts' and app_is_uploader_for_object(name));

create trigger trg_att_audit_ins after insert on attachments
for each row execute function trg_write_audit('insert');

create trigger trg_att_audit_upd after update on attachments
for each row execute function trg_write_audit('update');
