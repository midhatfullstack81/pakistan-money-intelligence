# Notifications

Notification event types:
- BANK_RATE_CHANGED
- NATIONAL_SAVINGS_RATE_CHANGED
- PORTFOLIO_IMPACT
- PETROL_PRICE_CHANGED
- DIESEL_PRICE_CHANGED
- USD_RATE_CHANGED
- GOLD_RATE_CHANGED
- SBP_RATE_CHANGED
- KIBOR_CHANGED

Flow:
data ingestion -> change detection -> notification event -> user preference filter -> push notification
