# Pakistan Money Intelligence

A Pakistan-focused personal finance and rates comparison app for Android and iOS. It is an
information and calculation tool, not a bank: it never holds money, never accesses bank
accounts and never stores bank credentials.

## What it does

- Money Planner: amount, profit rate, tax, duration and payout or reinvestment give gross
  profit, tax, net profit, monthly and annual equivalents and 1, 3 and 5 year projections.
- Product directory and comparison: National Savings and major Pakistani banks, with
  Islamic / Conventional filters, search, and a ranking of verified products by net profit.
- Portfolio: holdings saved on the device, with totals, allocation, estimated income and the
  effect of rate changes since each holding was saved.
- Rate-change log and a "What changed" card.
- Notification preferences (push delivery is not built yet).

## Data principle

Financial figures come from official sources only and are never invented. Every rate stores
its source URL, document reference, effective date, fetched and verified dates and verification
status. Historical rates are never overwritten or deleted. Everything shown in the app is an
estimate and is labelled as one.

## Repository layout

```
apps/api               Node.js + TypeScript + Express REST API
apps/mobile            React Native + Expo app
packages/calculator    Profit, portfolio and rate-impact calculations (with tests)
packages/shared        Shared TypeScript types
packages/validation    Zod request schemas
services/data-ingestion  Rate importer (data/rates/*.json -> database)
db/migrations          SQL migrations, applied in order in the Supabase SQL editor
data/rates             Sourced rate files used by the importer
docs                   Architecture, API, database, environment and deployment notes
```

## Quick start (Windows, PowerShell)

Requirements: Node.js 20 or newer, Git, a Supabase project, Expo Go on your phone.

```powershell
npm install
Copy-Item .env.example .env        # then fill in DATABASE_URL
npm test                           # calculator tests
npm run typecheck                  # all workspaces
npm run dev                        # API on http://localhost:4000
```

Mobile app (second terminal):

```powershell
cd apps/mobile
# create apps/mobile/.env containing EXPO_PUBLIC_API_URL=<API address>
npx expo start -c
```

See docs/ENVIRONMENT.md for every setting and docs/DEPLOYMENT.md for hosting.

## Rules

TypeScript strict mode. Calculations live in packages/calculator, never in the UI. Rates are
never hardcoded in business logic. Secrets and `.env` files are never committed.