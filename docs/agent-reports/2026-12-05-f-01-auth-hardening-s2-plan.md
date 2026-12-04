# Plan: Stage 2 — Rate Limiting, Anti-Enumeration & Delivery Safety (F-01)

- **Feature ID:** F-01 (Sign up, log in, OTP verification)
- **Scope:** Stage 2 of the login workflow security audit remediation (no schema changes, no new dependencies).
- **Lapses Addressed:**
  1. Missing IP + per-contact rate limiting on `/api/auth/send-code`, `/api/auth/login`, `/api/auth/signup` (#4).
  2. Unauthenticated account enumeration on `/api/auth/login` (404 before OTP) and `/api/auth/signup` (409 before OTP) (#5).
  3. Silent `200 ok: true` in production when SMS or SMTP delivery is unconfigured or fails (#8).
- **Files to Change:**
  - `src/lib/rate-limit.ts` (new sliding-window IP + contact rate limiter)
  - `src/content/auth.ts` (`rateLimitedError`, `deliveryUnavailableError`)
  - `src/app/api/auth/send-code/route.ts` (rate limit + `503` on unconfigured/failed prod delivery)
  - `src/app/api/auth/login/route.ts` (rate limit + verify OTP before user lookup)
  - `src/app/api/auth/signup/route.ts` (rate limit + verify OTP before existing-user lookup)
  - `tests/unit/f-01-auth-stage2.test.ts` (new Stage 2 security tests)
- **Paid calls needed:** None.
