# Plan: Stage 1 — OTP Core Security Hardening (F-01)

- **Feature ID:** F-01 (Sign up, log in, OTP verification)
- **Scope:** Stage 1 of the login security audit remediation (no schema changes, no new dependencies).
- **Lapses Addressed:**
  1. Lockout bypass & inbox flooding via unlimited `/api/auth/send-code` (60s resend cooldown + 15-minute rolling-window attempt cap).
  2. TOCTOU race condition on OTP consumption and attempt increments (atomic `updateMany` consumption + atomic `{ increment: 1 }` inside `$transaction`).
  3. Older unused OTP codes becoming active again after latest code is consumed (invalidate all prior unused OTPs for that contact when issuing a new code).
  4. Non-constant-time hash comparison & unbound OTP HMAC (`crypto.timingSafeEqual` + `${contact}:${code}` HMAC input).
  5. Minimum `AUTH_SECRET` length (≥ 32 chars) enforced in production.
- **Files to Change:**
  - `src/lib/auth-crypto.ts`
  - `src/lib/auth.ts`
  - `src/content/auth.ts`
  - `src/app/api/auth/send-code/route.ts`
  - `tests/unit/f-01-auth.test.ts`
  - `tests/e2e/auth.e2e.ts` (unique per-browser test email so Mobile + Desktop Chrome don't collide on the 60s cooldown)
- **Paid calls needed:** None.
