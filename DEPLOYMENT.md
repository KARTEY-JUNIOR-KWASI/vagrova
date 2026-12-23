# Vagrova Production Deployment Guide (Render + Neon)

## 1. Backend API + Neon PostgreSQL (`vagrova`)
- **Service Type:** Render Web Service (Docker)
- **URL:** `https://vagrova.onrender.com/api/v1`
- **Database:** Neon PostgreSQL (`DATABASE_URL`)
- **Key Environment Variables:**
  - `DATABASE_URL` = *(Neon PostgreSQL connection string)*
  - `JWT_SECRET` = *(strong random 32+ char secret)*
  - `NODE_ENV` = `production`
  - `PORT` = `10000`
  - `STORAGE_DRIVER` = `local`
  - `SMS_PROVIDER` = `smsonline`
  - `SMS_API_KEY` = *(SMSOnlineGH API key)*
  - `SMS_SENDER_ID` = `VAGROVA`
  - `ADMIN_ALERT_PHONE` = *(Admin phone for instant order alerts)*
  - `CLOUDINARY_CLOUD_NAME` = *(optional — enables permanent cloud photo & document storage)*
  - `CLOUDINARY_API_KEY` = *(optional — Cloudinary API key)*
  - `CLOUDINARY_API_SECRET` = *(optional — Cloudinary API secret)*
  - `ADMIN_STAFF_PASSCODE` = *(REQUIRED in production — strong 16+ char secondary passcode for staff/admin login)*
  - `ERROR_WEBHOOK_URL` = *(optional — Slack/Discord/PagerDuty webhook for 5xx & SMS failure alerts)*

### Database Migration Procedure (Safe / Non-Destructive)
- Never run `prisma db push --force-reset` or `prisma migrate reset` against production.
- First-time baseline on an existing Neon database:
  1. `pnpm --filter @vagrova/api exec prisma migrate resolve --applied 0001_baseline`
  2. `pnpm --filter @vagrova/api prisma:migrate` (`prisma migrate deploy` — applies `0002_otp_lockout_fields` and future migrations safely)

### Health & Uptime Monitoring
- **Health Endpoint:** `GET https://vagrova.onrender.com/api/v1/health` (verifies PostgreSQL connectivity via `SELECT 1`, returns uptime and memory RSS).
- Configure Render Health Check Path to `/api/v1/health` and an external monitor (e.g., UptimeRobot / BetterStack) polling every 5 minutes.

### Staging Environment
- Provision a separate Neon database branch (`vagrova-staging`) and a separate Render Web Service (`vagrova-api-staging`) + Static Sites (`vagrova-app-staging`, `vagrova-admin-staging`) pointing to a `staging` Git branch before promoting changes to `main`.

---

## 2. Customer & Driver PWA (`vagrova-app`)
- **Service Type:** Render Static Site
- **URL:** `https://vagrova-app.onrender.com`
- **Build Command:** `pnpm install && pnpm --filter @vagrova/ui build && pnpm --filter @vagrova/web build`
- **Publish Directory:** `apps/web/out`
- **Environment Variables:**
  - `NEXT_PUBLIC_API_URL` = `https://vagrova.onrender.com/api/v1`
  - `NEXT_PUBLIC_WS_URL` = `https://vagrova.onrender.com`

---

## 3. Laptop-Only Admin Console (`vagrova-admin`)
- **Service Type:** Render Web Service (Node)
- **Build Command:** `pnpm install && pnpm --filter @vagrova/ui build && pnpm --filter @vagrova/admin build`
- **Start Command:** `pnpm --filter @vagrova/admin start`
- **Environment Variables:**
  - `NEXT_PUBLIC_API_URL` = `https://vagrova.onrender.com/api/v1`
  - *(Optional: set `STATIC_EXPORT=true` only if deploying as a Render Static Site publishing `apps/admin/out`)*
- Access this private URL only from your laptop/desktop (`>= 1024px` enforced by `AdminShell`).
