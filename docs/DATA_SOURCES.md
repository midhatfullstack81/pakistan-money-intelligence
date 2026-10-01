# Data Sources

Use official/public sources wherever possible.

## Planned source groups
- State Bank of Pakistan (SBP): policy rate, KIBOR, FX and relevant financial-market data
- National Savings Pakistan: latest profit rates and historical rates
- Federal Board of Revenue (FBR): withholding-tax rules/rate cards
- Individual banks: official rate sheets, deposit/profit-rate pages and official notices
- Government/Petroleum Division/authorized official notifications for fuel prices
- Other official sources as coverage expands

## Data requirements
Every stored rate should have:
- provider
- product
- rate
- rate type
- effective_from
- effective_to when known
- source_url
- source_document/page when applicable
- published_at when known
- fetched_at
- verified_at
- verification_status
- parser_version
- notes

## Important
Do not present scraped data as verified until validation rules pass. Keep source attribution visible in the app. Respect each source's terms, robots rules, rate-sheet access, and applicable law.
