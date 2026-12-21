# AGENTS.md

## Repo state
- `backend/` (Node.js + Express + `mysql2`, CommonJS) and `frontend/` (React 19 + Vite + Tailwind v4, ESM) both exist.
- `PRD.md` is the product spec, `SCHEMA.md` is the authoritative DB schema, `RULES.md` holds mandatory constraints, `ARCHITECTURE.md` lists the planned layout. Read `RULES.md` + `PRD.md` before generating code.
- `backend/schema.sql` mirrors `SCHEMA.md` — keep both in sync if the schema changes.

## Backend commands (run in `backend/`)
- `npm install`
- Copy `.env.example` to root `.env` first; `backend/src/db.js` loads root `.env` (then optional `backend/.env`).
- `npm run db:init` — creates database `DB_NAME` if missing and applies `schema.sql`.
- `npm run db:seed` — upserts 10 dummy employees (ASN & NON_ASN), idempotent.
- `npm run dev` / `npm start` — server on `PORT` (default 3000), fails fast if DB unreachable.
- Routes: `POST /api/attendance/sync`, `GET /api/attendance`, `GET /api/employees`, `POST /api/employees`, `PATCH /api/employees/:employee_id`, `GET /api/audit-logs`, `GET /api/health`. List endpoints return `{ data, total, limit, offset }` (default limit 100, max 500) and accept `start_date`/`end_date` as `YYYY-MM-DD`.
- `mysql2` pool uses `dateStrings: true` so `device_timestamp` is returned as a string; `POST /sync` catches `ER_DUP_ENTRY` for idempotency and maps FK errors to `400 EMPLOYEE_NOT_FOUND`.

## Frontend commands (run in `frontend/`)
- `npm install`, then `npm run dev` (Vite on `5173`), `npm run build` (verify), `npm run preview`.
- Vite proxies `/api` to `VITE_API_PROXY_TARGET` (default `http://localhost:3000`); `VITE_API_BASE_URL` defaults to `/api`. See `frontend/.env.example`.
- Pages/routes: `/` Dashboard, `/presensi` Riwayat Presensi, `/pegawai` Manajemen Pegawai, `/audit` Log Audit. API calls live in `frontend/src/api/client.js`; all list pages consume `{ data, total, limit, offset }`.
- Tailwind v4 is configured via `@tailwindcss/vite` and `@import "tailwindcss";` in `src/index.css` — do not add a `tailwind.config.js`/PostCSS setup.

## Docker / deployment
- Root `.env` (copied from `.env.example`) drives both Compose files; Compose overrides `DB_HOST=mysql` and internal `PORT=3000`. MySQL container creates `DB_USER`/`DB_PASSWORD`/`DB_NAME` from those vars.
- Dev: `docker compose -f docker-compose.dev.yml up -d --build` (frontend `5173`, backend `3000`, MySQL exposed on `MYSQL_PORT`). Prod: `docker compose -f docker-compose.prod.yml up -d --build` (only Nginx frontend published on `PROD_FRONTEND_PORT`; Nginx proxies `/api/` to `backend:3000`).
- After first start run schema/seed inside backend container: `docker compose -f <file> exec backend npm run db:init` then `npm run db:seed`.
- `backend/Dockerfile` and `frontend/Dockerfile` are multi-stage with `development` and `production` targets; `frontend/nginx.conf` handles SPA fallback + `/api` proxy. `docker` CLI is not guaranteed to be installed in this workspace.

## Non-negotiable rules (RULES.md / PRD.md)
- Write code comments and UI text in Indonesian.
- All DB credentials and ports must come from `.env`; never hardcode passwords or commit secrets.
- `POST /api/attendance/sync` must be idempotent on `event_id`:
  - new event → insert into `attendance_logs`, respond `201` `{ status: "ACK", event_id, duplicate: false }`
  - existing `event_id` → no new row, respond `200` `{ status: "ACK", event_id, duplicate: true }` (never 500)
  - invalid payload → `400` with structured error
- `ADMIN_OVERRIDE` attendance rows must also insert an `audit_logs` entry with a non-empty `reason`.
- No raw fingerprint images stored; only `template_id` mapping in `employees`.

## Schema gotchas (SCHEMA.md)
- `attendance_logs.employee_id` and `audit_logs.employee_id` FK-reference `employees.employee_id` (the `VARCHAR(50)` business key, not the numeric `id`).
- `audit_logs.event_id` FK-references `attendance_logs.event_id`, so the attendance row must be inserted first.
- `attendance_logs.event_id` is `UNIQUE` — rely on it (or handle duplicate-key error) for idempotency rather than check-then-insert only.
