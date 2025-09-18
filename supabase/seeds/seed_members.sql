insert into orgs (id, name, base_currency)
  values ('00000000-0000-0000-0000-000000000001', 'Dev Org', 'USD')
  on conflict do nothing;

  insert into members (org_id, user_id, role, accepted_at)
  values
    ('00000000-0000-0000-0000-000000000001', '7dab7d9e-e946-4967-bb88-e3cda4167bf1', 'Owner', now()),
    ('00000000-0000-0000-0000-000000000001', '87c59acf-6a21-445e-8f97-e0011537782e', 'Treasurer', now())
  on conflict do nothing;