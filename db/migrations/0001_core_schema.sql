-- Core schema for product rates. Rates are append-only: new row per change.

create table rate_sources (
  id uuid primary key default gen_random_uuid(),
  provider text not null,
  source_url text not null,
  document_reference text,
  source_type text not null
    check (source_type in ('official_website', 'official_pdf', 'sbp', 'national_savings', 'other')),
  status text not null default 'active'
    check (status in ('active', 'broken', 'retired')),
  last_checked_at timestamptz,
  created_at timestamptz not null default now()
);

create table providers (
  id uuid primary key default gen_random_uuid(),
  name text not null unique,
  short_name text,
  provider_type text not null
    check (provider_type in ('bank', 'islamic_bank', 'national_savings')),
  website_url text,
  created_at timestamptz not null default now()
);

create table financial_products (
  id uuid primary key default gen_random_uuid(),
  provider_id uuid not null references providers(id),
  name text not null,
  category text not null
    check (category in ('savings_account', 'term_deposit', 'national_savings_scheme', 'other')),
  compliance text not null
    check (compliance in ('islamic', 'conventional')),
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  unique (provider_id, name)
);

create table product_rates (
  id uuid primary key default gen_random_uuid(),
  product_id uuid not null references financial_products(id),
  rate numeric(6, 3) not null check (rate >= 0),
  rate_type text not null
    check (rate_type in ('fixed', 'variable', 'expected_profit')),
  payout_frequency text not null
    check (payout_frequency in ('monthly', 'quarterly', 'half_yearly', 'yearly', 'at_maturity')),
  tenor_months integer check (tenor_months > 0),
  minimum_balance numeric(18, 2),
  maximum_balance numeric(18, 2),
  effective_from date not null,
  effective_to date,
  published_at date,
  source_id uuid references rate_sources(id),
  verification_status text not null default 'unverified'
    check (verification_status in ('unverified', 'verified', 'needs_review')),
  fetched_at timestamptz,
  verified_at timestamptz,
  parser_version text,
  notes text,
  created_at timestamptz not null default now()
);

create index product_rates_product_effective_idx
  on product_rates (product_id, effective_from desc);

create table tax_rules (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  filer_status text not null check (filer_status in ('filer', 'non_filer')),
  rate_percent numeric(5, 2) not null check (rate_percent >= 0 and rate_percent <= 100),
  effective_from date not null,
  effective_to date,
  source_id uuid references rate_sources(id),
  verification_status text not null default 'unverified'
    check (verification_status in ('unverified', 'verified', 'needs_review')),
  created_at timestamptz not null default now()
);

-- Never delete historical rates.
create function prevent_rate_delete() returns trigger as $$
begin
  raise exception 'product_rates is append-only; deleting history is not allowed';
end;
$$ language plpgsql;

create trigger product_rates_no_delete
  before delete on product_rates
  for each row execute function prevent_rate_delete();

-- Block public access through Supabase's auto API. Our backend connects directly.
alter table rate_sources enable row level security;
alter table providers enable row level security;
alter table financial_products enable row level security;
alter table product_rates enable row level security;
alter table tax_rules enable row level security;