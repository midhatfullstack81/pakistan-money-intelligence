alter table financial_products add column eligibility_note text;

insert into providers (name, short_name, provider_type, website_url) values
  ('National Savings (CDNS)', 'NSS', 'national_savings', 'https://savings.gov.pk'),
  ('United Bank Limited', 'UBL', 'bank', null),
  ('Habib Bank Limited', 'HBL', 'bank', null),
  ('Meezan Bank', 'Meezan', 'islamic_bank', null),
  ('MCB Bank Limited', 'MCB', 'bank', null),
  ('Allied Bank Limited', 'ABL', 'bank', null),
  ('Bank Alfalah', 'Alfalah', 'bank', null),
  ('Bank AL Habib', 'BAHL', 'bank', null),
  ('National Bank of Pakistan', 'NBP', 'bank', null);

-- Conventional products for the conventional banks.
insert into financial_products (provider_id, name, category, compliance)
select p.id, t.name, t.category, 'conventional'
from providers p
cross join (values
  ('Savings Account', 'savings_account'),
  ('Term Deposit', 'term_deposit')
) as t(name, category)
where p.provider_type = 'bank';

-- Islamic products for every bank, including the fully Islamic one.
insert into financial_products (provider_id, name, category, compliance)
select p.id, t.name, t.category, 'islamic'
from providers p
cross join (values
  ('Islamic Savings Account', 'savings_account'),
  ('Islamic Term Deposit', 'term_deposit')
) as t(name, category)
where p.provider_type in ('bank', 'islamic_bank');

-- National Savings schemes.
insert into financial_products (provider_id, name, category, compliance, eligibility_note)
select p.id, t.name, 'national_savings_scheme', t.compliance, t.note
from providers p
cross join (values
  ('Regular Income Certificate', 'conventional', null),
  ('Special Savings Certificate', 'conventional', null),
  ('Defence Savings Certificate', 'conventional', null),
  ('Short Term Savings Certificate', 'conventional', null),
  ('Special Savings Account', 'conventional', null),
  ('Behbood Savings Certificate', 'conventional',
    'Restricted: senior citizens, widows and disabled persons. Check CDNS for exact eligibility.'),
  ('Sarwa Islamic Savings Account', 'islamic', null),
  ('Sarwa Islamic Term Account', 'islamic', null)
) as t(name, compliance, note)
where p.provider_type = 'national_savings';