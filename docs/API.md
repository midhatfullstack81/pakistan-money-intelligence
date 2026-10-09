# API

Base path: `/api/v1`. JSON in and out. Errors use one shape:
`{ "error": { "code": "VALIDATION_ERROR", "message": "...", "issues": [...] } }`.
Requests are limited to 120 per minute per address. All money figures are estimates.

## Health

- `GET /health` - service is up.
- `GET /health/db` - database connection check.

## Products and rates

- `GET /api/v1/products?compliance=islamic|conventional&q=text` - products with their newest
  verified rate in force today (`latestRate` is null when none is verified).
- `GET /api/v1/rates/latest` - newest valid rate per product, with source and freshness.
- `GET /api/v1/tax-rules` - verified tax rules in force today (empty until verified).
- `GET /api/v1/fuel/latest` - placeholder.

## Calculations

- `POST /api/v1/calculations/profit` - body: amount, annualRate, taxRate, years (max 50), reinvest.
- `POST /api/v1/compare` - body: amount, taxRate, years, reinvest, optional compliance. Ranks verified
  products by net profit, skipping products whose balance limits exclude the amount.
- `POST /api/v1/portfolio/summary` - body: holdings (id, productId, amount, savedRate), taxRate or null.
  Returns per-holding and total estimates at current verified rates.
- `POST /api/v1/changes/recent` - body: days (1 to 90), holdings, taxRate. Returns recent rate changes
  with the estimated yearly effect on matching holdings.

Holdings are stored on the device. The app sends them with each request and nothing is kept
on the server.