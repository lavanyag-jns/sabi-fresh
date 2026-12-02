# Plan: Install Pinned Prisma & Configure Local Prisma Studio for Supabase PostgreSQL

- Feature ID: scaffold-db (PRD §4.2 database, approved by Lavanya)
- Applicable "Done when" lines:
  - `prisma` (devDependency) and `@prisma/client` (dependency) installed with exact pinned versions in `package.json` (`pnpm check:pins` passes).
  - `prisma/schema.prisma` configured for Supabase PostgreSQL (`provider = "postgresql"`).
  - `db:studio` script added to `package.json` loading `DATABASE_URL` from `.env.local`.
  - No migrations pushed, no secrets read/logged/committed, `pnpm secrets:scan` passes.
  - `pnpm verify` exits 0.
- EC and OQ IDs touched: None (Tech stack Database row decided by Lavanya: Supabase PostgreSQL).
- Files to change:
  - `docs/agent-reports/2026-12-02-scaffold-db-prisma-plan.md`
  - `package.json` & `pnpm-lock.yaml`
  - `prisma/schema.prisma` (and `prisma.config.ts` if Prisma 7 requires it)
- Paid calls needed: none.
