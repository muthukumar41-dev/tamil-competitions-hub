# Tamil Competitions Hub

Full-stack app for Tamil Nadu competitions.

## Stack (Vercel)

- Frontend: React + Vite (`frontend/`)
- API: Node.js + Express + TypeScript (`server/`)
- ORM: Prisma
- Database: PostgreSQL (Neon)
- Files: Vercel Blob
- Auth: JWT + bcrypt

Legacy ASP.NET + SQL Server code remains under `Backend/` for reference and is **not** used in production.

## Local setup

### 1. PostgreSQL (Neon)

1. Create a free project at https://neon.tech
2. Copy the connection string into `server/.env` as `DATABASE_URL`

### 2. Server env

```bash
cp server/.env.example server/.env
```

Set at least:

- `DATABASE_URL`
- `JWT_SECRET` (long random string)
- `ADMIN_PASSWORD` (initial admin password)

Optional for local brochure uploads without Blob: leave `BLOB_READ_WRITE_TOKEN` empty (files store under `server/uploads/`).

### 3. Install + migrate + seed

```bash
npm --prefix server install
npm --prefix server exec prisma migrate dev --name init
npm --prefix server run prisma:seed
npm --prefix frontend install
```

### 4. Run

```bash
npm --prefix server run dev
npm --prefix frontend run dev
```

- Frontend: http://localhost:5173
- API: http://localhost:5000/api/health

Default admin username: `admin` (password from `ADMIN_PASSWORD`).

## Vercel deployment

1. Push this repo to GitHub
2. Import the project in Vercel (root of the repo)
3. Create a Neon database and Vercel Blob store
4. Set environment variables in Vercel:

| Name | Notes |
|------|--------|
| `DATABASE_URL` | Neon pooled connection string |
| `JWT_SECRET` | Strong secret |
| `ADMIN_USERNAME` | e.g. `admin` |
| `ADMIN_PASSWORD` | Initial admin password |
| `BLOB_READ_WRITE_TOKEN` | From Vercel Blob |
| `ALLOWED_ORIGINS` | Your Vercel URL, e.g. `https://xxx.vercel.app` |
| `VITE_API_BASE_URL` | `/api` or `https://xxx.vercel.app/api` |

5. After first deploy, run migrations once:

```bash
cd server
npx prisma migrate deploy
npx prisma db seed
```

(or use Neon SQL / Vercel deploy hook)

6. Open the Vercel URL and smoke-test Home / Admin / Volunteer flows

## API compatibility

Routes match the previous ASP.NET API under `/api/*` so the existing Figma React UI works with minimal changes.
