# Architecture

## Monorepo
- apps/mobile: React Native + Expo + TypeScript
- apps/api: Node.js + TypeScript
- packages/shared: shared types/constants
- packages/calculator: deterministic finance calculations
- packages/validation: Zod/domain validation
- services/data-ingestion: source collectors/parsers
- services/notifications: change detection and push jobs
- docs: product/data/architecture documentation

## Runtime flow

Official Sources
    -> ingestion collectors
    -> normalization
    -> validation
    -> PostgreSQL
    -> calculation engine
    -> API
    -> React Native app

Rate change:
source -> collector -> normalized rate -> compare old/new -> audit event -> recalculate affected portfolios -> push notification

## Design principles
- Mobile never scrapes official sources directly.
- Backend owns source ingestion.
- Calculations are deterministic and testable.
- Financial data has provenance.
- Separate raw source data from normalized product data.
- Keep historical records; do not overwrite history.
- Use UTC timestamps internally and localize for UI.
- Never store bank credentials.
