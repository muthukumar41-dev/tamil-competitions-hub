# Deploy to Vercel (Hobby) — checklist

## Accounts (free)

1. [Neon](https://neon.tech) — PostgreSQL
2. [Vercel](https://vercel.com) — hosting (same GitHub account recommended)
3. Enable **Vercel Blob** on the project (Storage → Blob)

## Neon

1. Create project `tamil-competitions-hub`
2. Copy **pooled** connection string → `DATABASE_URL`
3. Keep the database empty (migrations create tables)

## Vercel project settings

- Root Directory: repository root (not `frontend/` alone)
- Build Command: from `vercel.json` (or leave default)
- Output Directory: `frontend/dist`
- Install: `npm install` at root (runs `postinstall` → Prisma generate)

## Environment variables (Vercel → Settings → Environment Variables)

| Variable | Example / notes |
|----------|-----------------|
| `DATABASE_URL` | Neon pooled URL |
| `JWT_SECRET` | long random string |
| `JWT_ISSUER` | `TamilCompetitionsHub` |
| `JWT_AUDIENCE` | `TamilCompetitionsHub.Client` |
| `JWT_EXPIRES_HOURS` | `8` |
| `ADMIN_USERNAME` | `admin` |
| `ADMIN_PASSWORD` | your strong password (seed only) |
| `ADMIN_NAME` | `System Administrator` |
| `BLOB_READ_WRITE_TOKEN` | from Vercel Blob store |
| `ALLOWED_ORIGINS` | `https://YOUR-APP.vercel.app,VERCEL` |
| `VITE_API_BASE_URL` | `/api` or `https://YOUR-APP.vercel.app/api` |

Apply to Production (+ Preview if desired).

## After first deploy

From your machine (with `DATABASE_URL` in `server/.env`):

```bash
cd server
npx prisma migrate deploy
npx prisma db seed
```

## Smoke test

1. Open the Vercel URL → Home loads, language switch works
2. `/admin/login` → admin credentials
3. Create volunteer → copy one-time password
4. Volunteer login → change password → upload competition + brochure
5. Public Home shows the competition; brochure view/download works

## Local API (optional)

```bash
cp server/.env.example server/.env
# fill DATABASE_URL, JWT_SECRET, ADMIN_PASSWORD
npm --prefix server install
npx prisma migrate deploy
npm --prefix server run prisma:seed
npm --prefix server run dev
npm --prefix frontend run dev
```
