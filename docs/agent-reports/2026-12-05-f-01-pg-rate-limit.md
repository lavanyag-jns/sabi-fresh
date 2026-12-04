# Report: PostgreSQL IP Rate Limiting & Frontend 429 Countdown (F-01)

## Task and Feature ID
- **Feature ID:** F-01 (Auth forms: Create account, Log in, Send/Resend code, Log out)
- **Goal:** Implement Lavanya's approved PostgreSQL-backed IP rate-limiting policy across all auth forms, verified IP header handling, and frontend HTTP 429 countdown UX.

## Plan
- See `docs/agent-reports/2026-12-05-f-01-pg-rate-limit-plan.md`.

## Database Migration
- Added `RateLimitEvent` table to `prisma/schema.prisma` (`id`, `bucketKey`, `createdAt`, `expiresAt`) with indexes `@@index([bucketKey, createdAt])` and `@@index([expiresAt])`.
- Synced cleanly with `pnpm exec prisma db push` and regenerated Prisma Client (`pnpm exec prisma generate`). Zero existing `User`, `OtpCode`, or `Session` records were modified or deleted.

## Files Changed
- `prisma/schema.prisma` — added `RateLimitEvent` model and indexes.
- `src/lib/client-ip.ts` — verified IP detection (`x-vercel-forwarded-for` on Vercel, `x-real-ip` / rightmost `x-forwarded-for` only when `TRUST_PROXY_HEADERS=true`, spoofed `X-Forwarded-For` ignored otherwise), IPv4-mapped IPv6 (`::ffff:`) normalization, and hashed fallback key (`anon:<hash>`) for unknown IPs.
- `src/lib/rate-limit.ts` — PostgreSQL sliding-window rate limiter using single-transaction `pg_advisory_xact_lock`, enforcing:
  - Send/resend OTP: `10 / IP / 15m` + `5 / contact / 1h` (+ existing 60s resend cooldown)
  - Login: `20 / IP / 15m` + `10 / contact / 15m` (+ existing 5 wrong codes → 15m lockout)
  - Signup: `20 / IP / 15m` + `10 / contact / 15m`
  - Logout: `30 / IP / 15m`
  - Global auth ceiling: `60 / IP / 15m` across all auth POST routes
  - Throttled automatic cleanup of expired `RateLimitEvent` rows (`expiresAt <= now`)
  - Standard headers: `Retry-After`, `X-RateLimit-Limit`, `X-RateLimit-Remaining`, `X-RateLimit-Reset`, `Cache-Control: no-store`.
- `src/app/api/auth/send-code/route.ts`, `login/route.ts`, `signup/route.ts`, `logout/route.ts` — enforced IP rate limit before body parsing and contact rate limit after parsing.
- `src/content/auth.ts` — added plain-language countdown copy (`retryInPrefix`, `secondUnit`, `secondsUnit`, reading grade ≤ 8).
- `src/components/AuthForm/useRetryCooldown.ts`, `authClient.ts`, `AuthFields.tsx`, `AuthForm.tsx` — parsed `Retry-After` on HTTP 429, disabled the relevant button during cooldown, displayed live seconds countdown in the existing `role="status"` live region, and re-enabled automatically at `0`.
- `tests/unit/f-01-rate-limit.test.ts`, `tests/unit/f-01-auth-stage2.test.ts`, `tests/e2e/auth.e2e.ts` — comprehensive unit and Playwright E2E coverage.
- `docs/agent-reports/2026-12-05-f-01-pg-rate-limit-plan.md` & `docs/agent-reports/2026-12-05-f-01-pg-rate-limit.md`.

## Commands and Outputs

### `pnpm verify`
```text
$ pnpm build && pnpm typecheck && pnpm lint && pnpm format:check && pnpm check:pins && pnpm test && pnpm test:e2e && pnpm secrets:scan
✓ Compiled successfully in 11.1s
✓ Generating static pages using 3 workers (9/9) in 553ms
$ tsc6 --noEmit
$ eslint .
$ prettier --check .
All matched files use Prettier code style!
$ node scripts/check-pins.mjs
All dependencies in package.json are pinned to exact versions.
$ vitest run
 Test Files  8 passed (8)
      Tests  28 passed (28)
$ playwright test
  1 skipped
  25 passed (1.3m)
$ node scripts/secrets-scan.mjs
Secret scan passed: 0 findings.
```
Exit code: `0`.

## Done When Checklist
- Approved IP limits (10 / 20 / 20 / 30 / 60 global) + existing secondary safeguards — **PASS** (`tests/unit/f-01-rate-limit.test.ts`)
- PostgreSQL-backed atomic transactions (`pg_advisory_xact_lock`), multi-instance persistence, indexes, and automatic expired cleanup — **PASS** (`tests/unit/f-01-rate-limit.test.ts`)
- Verified IP header handling, spoofed `X-Forwarded-For` rejection, `::ffff:` IPv6 normalization, safe unknown IP handling — **PASS** (`tests/unit/f-01-rate-limit.test.ts`)
- Frontend HTTP 429 countdown in `role="status"`, button disable & auto re-enable — **PASS** (`tests/e2e/auth.e2e.ts` on Mobile + Desktop Chrome)
- `pnpm verify` exits `0` & `pnpm secrets:scan` exits `0` — **PASS**

## Permissions Requested
- None.

## Open Questions Hit
- None.

## Next Piece
- Wait for Lavanya's reply before starting the next piece (e.g., Piece 4: Dashboard shell `/dashboard` + `/not-built-yet`).
