# Deployment

The API runs on Render's free tier, defined by `render.yaml`. The database is Supabase.

- Build: `npm ci --workspace=@pmi/api --include=dev` then `npm run build --workspace=@pmi/api` (tsup bundle).
- Start: `npm run start --workspace=@pmi/api`. Health check: `/health`.
- Secrets: DATABASE_URL is entered in the Render dashboard, never in the repo. It must be a single line.
- Database certificate: `DATABASE_SSL_CA_FILE=db/supabase-ca.crt` verifies the Supabase certificate.
- Every push to `main` redeploys the API. Do not push broken code to `main`.

## Known limits of the free tier

- The service sleeps after about 15 minutes without traffic, and the first request can take about a minute.
  The app's request timeout is 60 seconds for this reason.
- Supabase free projects pause after a period of inactivity and need to be restored from the dashboard.
- Free tiers are meant for testing. Move to a paid plan before real users depend on the app.

## Checks after a deploy

```powershell
curl.exe -s https://<your-service>.onrender.com/health/db
```