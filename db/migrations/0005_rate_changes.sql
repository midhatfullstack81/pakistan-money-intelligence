-- Duplicate protection: one verified rate per product, date, tenor and balance tier.
create unique index product_rates_verified_unique
  on product_rates (product_id, effective_from, coalesce(tenor_months, 0), coalesce(minimum_balance, 0))
  where verification_status = 'verified';

-- A record of every change between consecutive verified rates.
create table rate_changes (
  id uuid primary key default gen_random_uuid(),
  product_id uuid not null references financial_products(id),
  old_rate_id uuid not null references product_rates(id),
  new_rate_id uuid not null references product_rates(id),
  old_rate numeric(6, 3) not null,
  new_rate numeric(6, 3) not null,
  effective_from date not null,
  detected_at timestamptz not null default now()
);

create index rate_changes_product_idx on rate_changes (product_id, detected_at desc);
alter table rate_changes enable row level security;

create function record_rate_change() returns trigger as $$
declare
  prev product_rates%rowtype;
begin
  if new.verification_status <> 'verified' then
    return new;
  end if;

  select * into prev
  from product_rates
  where product_id = new.product_id
    and id <> new.id
    and verification_status = 'verified'
    and coalesce(tenor_months, 0) = coalesce(new.tenor_months, 0)
    and coalesce(minimum_balance, 0) = coalesce(new.minimum_balance, 0)
    and effective_from < new.effective_from
  order by effective_from desc, created_at desc
  limit 1;

  if found and prev.rate <> new.rate then
    insert into rate_changes
      (product_id, old_rate_id, new_rate_id, old_rate, new_rate, effective_from)
    values
      (new.product_id, prev.id, new.id, prev.rate, new.rate, new.effective_from);
  end if;

  return new;
end;
$$ language plpgsql;

create trigger product_rates_record_change
  after insert on product_rates
  for each row execute function record_rate_change();