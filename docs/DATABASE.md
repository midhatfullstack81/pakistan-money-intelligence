# Database Model

Core tables:
- banks
- financial_products
- product_rates
- rate_history
- rate_sources
- tax_rules
- fuel_prices
- market_rates
- users
- user_profiles
- portfolios
- portfolio_holdings
- notification_devices
- notification_preferences
- notification_events
- data_ingestion_runs
- data_quality_events
- audit_logs

Important product_rates fields:
id, product_id, rate, rate_type, payout_frequency, minimum_balance, maximum_balance, effective_from, effective_to, source_id, verification_status, fetched_at, verified_at

Important rate_sources fields:
id, provider, source_url, document_reference, source_type, last_checked_at, status

Never destroy historical rate records when a new rate arrives.
