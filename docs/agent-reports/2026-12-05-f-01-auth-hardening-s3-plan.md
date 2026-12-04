# Plan: Stage 3 — CSRF, Cookies, Cache & HTTP Security Headers (F-01)

- **Feature ID:** F-01 (Sign up, log in, session & auth routes)
- **Scope:** Stage 3 of the login workflow security audit remediation (no schema changes, no new dependencies).
- **Lapses Addressed:**
  1. Missing `Origin`/`Host` + `Sec-Fetch-Site` CSRF validation on mutating `/api/auth/*` POST routes (#7).
  2. Production session cookie hardening with `__Host-sabi_session` prefix (#7).
  3. Missing `Cache-Control: no-store` on `/api/auth/me` and auth endpoints (#9).
  4. Missing HTTP security headers (`CSP` with `frame-ancestors 'none'`, `X-Frame-Options: DENY`, `X-Content-Type-Options: nosniff`, `Referrer-Policy`, `Permissions-Policy`, `HSTS`) in `next.config.ts` (#10).
- **Files to Change:**
  - `src/lib/request-security.ts` (new CSRF `isSameOriginRequest` + `forbiddenOriginResponse` + `NO_STORE_HEADERS`)
  - `src/lib/auth.ts` (`getSessionCookieName()` returning `__Host-sabi_session` in production)
  - `next.config.ts` (global security headers + `/api/auth/:path*` `Cache-Control: no-store`)
  - `src/app/api/auth/send-code/route.ts`, `login/route.ts`, `signup/route.ts`, `logout/route.ts`, `me/route.ts`
  - `tests/unit/f-01-auth-stage3.test.ts` (new Stage 3 security tests)
- **Paid calls needed:** None.
