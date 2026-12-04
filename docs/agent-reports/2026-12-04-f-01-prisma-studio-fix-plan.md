# Plan: Permanent Prisma Studio Fix for Local `prisma dev`

- **Feature / Scope:** F-01 (Auth & local PostgreSQL developer tooling)
- **Root Cause:** Prisma Studio (`prisma@7.10.1`) uses `postgres@3.4.7` with default `max: 10` pooled connections and strips pool query params from `DATABASE_URL`. Concurrent `/bff` introspection queries against local `prisma dev` (PGlite on port `51214`) collide on the unnamed prepared statement (`PostgresError 26000` in `exec_bind_message`).
- **Empirical `pg.Pool` Check:** `src/lib/db.ts` (`pg.Pool` `max: 10`) passed 5 waves x 5 concurrent parameterized queries with 0 errors against `localhost:51214`, so `src/lib/db.ts` does not need modification.
- **Files to Change:**
  - `prisma.config.ts` — set `process.env.PGMAX = "1"` only when `DATABASE_URL` points to `postgres://` or `postgresql://` on `localhost:51214` or `127.0.0.1:51214` (and `PGMAX` is unset).
- **Files Untouched:** `prisma/schema.prisma`, `prisma/migrations/`, `src/lib/db.ts`, `package.json`, `.env.local`, `dev.db`.
- **Verification:**
  - `pnpm verify` exits `0`
  - Launch Prisma Studio without manual `PGMAX` override → verify initial load, multiple browser refreshes, AND full Studio process restart → all 3 tables (`User`, `OtpCode`, `Session`) load with `0` `/bff` errors.
- **Paid calls needed:** None.
