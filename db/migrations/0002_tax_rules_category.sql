-- Tax rules now say which kind of profit they apply to.
-- tax_rules is empty, so adding a required column is safe.
alter table tax_rules
  add column category text not null
    check (category in ('bank_deposit', 'national_savings', 'government_securities', 'other')),
  add column applies_to text;

create index tax_rules_lookup_idx
  on tax_rules (category, filer_status, effective_from desc);