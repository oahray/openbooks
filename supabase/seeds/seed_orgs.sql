insert into orgs (id, name, base_currency)
  values ('00000000-0000-0000-0000-000000000001', 'Dev Org', 'USD')
  on conflict do nothing;
