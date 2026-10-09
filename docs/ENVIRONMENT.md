# Environment

Real values live only in `.env` files, which are ignored by Git. Commit only `.env.example`.

## Mobile (`apps/mobile/.env`)

| Variable | Purpose |
|---|---|
| EXPO_PUBLIC_API_URL | Address of the API, for example the deployed https address. Restart Expo with `npx expo start -c` after changing it. |

## API and tools (`.env` in the repo root)

| Variable | Required | Purpose |
|---|---|---|
| DATABASE_URL | yes | Supabase Session pooler connection string. Must be one line. |
| DATABASE_SSL_CA_FILE | recommended | Path from the repo root to the Supabase CA file (`db/supabase-ca.crt`). When set, the database certificate is verified. |
| NODE_ENV | no | development (default), test or production. |
| PORT | no | Defaults to 4000. Hosts set this themselves. |
| CORS_ORIGINS | no | Comma-separated allowed browser origins. The mobile app does not need it. |

## Reserved (not used yet)

JWT_SECRET, EXPO_ACCESS_TOKEN and the *_SOURCE_URL variables are placeholders for later work.