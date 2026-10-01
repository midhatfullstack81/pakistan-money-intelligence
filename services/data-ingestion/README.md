# Data Ingestion Service

Create one connector/adapter per official source.

Planned adapters:
- sbp
- national-savings
- fbr
- bank-rate-sheets
- fuel-price

Each adapter should:
1. Fetch source.
2. Parse raw data.
3. Normalize fields.
4. Validate values.
5. Attach provenance.
6. Compare against existing records.
7. Create a rate-change event when appropriate.
8. Never silently overwrite history.

Start with official/public sources and free access. Add manual review for ambiguous or unexpected changes.
