# Plan: Configure `AUTH_SECRET` and Wire HMAC-SHA256 Hashing

- Feature ID: F-01 (PRD §4.1 Security)
- Applicable "Done when" lines:
  - `AUTH_SECRET=` added to `.env.example` (name only, no `NEXT_PUBLIC_` prefix).
  - Cryptographically random 32-byte `AUTH_SECRET` written directly to gitignored `.env.local` without printing or logging its value.
  - `hashSecret` in `src/lib/auth-crypto.ts` uses HMAC-SHA256 keyed with `process.env.AUTH_SECRET` (throwing in production if unset).
  - Unit test in `tests/unit/f-01-auth.test.ts` verifies HMAC keying and production guard.
  - `pnpm verify` exits 0 and `pnpm secrets:scan` finds 0 issues.
- EC and OQ IDs touched: None.
- Files to change:
  - `docs/agent-reports/2026-12-04-f-01-auth-secret-plan.md`
  - `.env.example`
  - `.env.local` (gitignored, not committed)
  - `src/lib/auth-crypto.ts`
  - `tests/unit/f-01-auth.test.ts`
- Paid calls needed: none.
