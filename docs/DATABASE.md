# Database

PostgreSQL on Supabase. Migrations in `db/migrations` are run once, in order, in the Supabase SQL editor.
Row Level Security is on for every table with no policies, so only the API (a direct connection) can read or write.

## Tables

- `providers` - banks and National Savings.
- `financial_products` - products per provider, with compliance (islamic / conventional) and an eligibility note.
- `rate_sources` - where a rate came from: URL, document reference, type, last checked.
- `product_rates` - append-only history. A new row for every change; deleting rows is blocked by a trigger.
  Duplicate verified rows for the same product, date, tenor and balance tier are blocked by a unique index.
- `tax_rules` - tax rate by category and filer status, with effective dates. Overlapping verified rules are blocked.
- `rate_changes` - filled automatically by a trigger when a new verified rate differs from the previous one.

## Migrations

0001 core schema, 0002 tax rule category, 0003 tax rule overlap constraint, 0004 providers and
products (no rates), 0005 rate-change log and duplicate protection.

## Adding rates

Rates are never typed from memory. Copy them from the official page into a JSON file in `data/rates`
(see `data/rates/2026-10-national-savings.json`), then:

```powershell
npm run import-rates --workspace=@pmi/data-ingestion -- data/rates/<file>.json --dry-run
npm run import-rates --workspace=@pmi/data-ingestion -- data/rates/<file>.json
```

The dry run validates everything and saves nothing. Set `"verified": true` only after checking each
rate against its source. Changes against the previous rate are printed and logged.