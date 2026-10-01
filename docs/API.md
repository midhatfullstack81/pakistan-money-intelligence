# API Outline

## Public/mobile API
GET /health
GET /api/v1/products
GET /api/v1/products/:id
GET /api/v1/rates/latest
GET /api/v1/rates/history
GET /api/v1/sources
GET /api/v1/fuel/latest
GET /api/v1/fuel/history
GET /api/v1/market/snapshot

POST /api/v1/calculations/profit
POST /api/v1/calculations/compare
POST /api/v1/calculations/project

Portfolio:
GET /api/v1/portfolio
POST /api/v1/portfolio/holdings
PATCH /api/v1/portfolio/holdings/:id
DELETE /api/v1/portfolio/holdings/:id
GET /api/v1/portfolio/impact

Notifications:
POST /api/v1/devices
GET /api/v1/notifications/preferences
PATCH /api/v1/notifications/preferences

## Admin/data API
POST /api/v1/admin/ingestion/run
GET /api/v1/admin/ingestion/runs
GET /api/v1/admin/data-review
POST /api/v1/admin/data-review/:id/approve
POST /api/v1/admin/data-review/:id/reject

Authentication/authorization should be added before exposing admin endpoints.
