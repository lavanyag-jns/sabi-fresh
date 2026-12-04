# Report: Stage 3 — CSRF, Cookies, Cache & HTTP Security Headers (F-01)

## Task and Feature ID
- **Feature ID:** F-01 (Sign up, log in, session & auth routes)
- **Goal:** Complete Stage 3 of the login workflow security audit remediation without schema or dependency changes.

## Plan
- See `docs/agent-reports/2026-12-05-f-01-auth-hardening-s3-plan.md`.

## Files Changed
- `src/lib/request-security.ts` — added `isSameOriginRequest()` (`Origin` vs `Host`/`X-Forwarded-Host` + `Sec-Fetch-Site: cross-site` check), `forbiddenOriginResponse()` (`403` + `Cache-Control: no-store`), and `NO_STORE_HEADERS`.
- `src/lib/auth.ts` — added `getSessionCookieName()` returning `__Host-sabi_session` in production (`Secure`, `HttpOnly`, `SameSite=Lax`, `Path=/`).
- `next.config.ts` — added global security headers (`Content-Security-Policy` with `frame-ancestors 'none'`, `X-Frame-Options: DENY`, `X-Content-Type-Options: nosniff`, `Referrer-Policy`, `Permissions-Policy`, `Strict-Transport-Security`) and `Cache-Control: no-store` on `/api/auth/:path*`.
- `src/app/api/auth/send-code/route.ts`, `login/route.ts`, `signup/route.ts`, `logout/route.ts`, `me/route.ts` — enforced same-origin CSRF validation on all mutating POST routes, switched cookie reads to `getSessionCookieName()`, and added `Cache-Control: no-store`.
- `tests/unit/f-01-auth-stage3.test.ts` — unit tests for CSRF guard, `403` across all mutating auth routes, `__Host-sabi_session` in production, and `next.config.ts` security headers.
- `docs/agent-reports/2026-12-05-f-01-auth-hardening-s3-plan.md` & `docs/agent-reports/2026-12-05-f-01-auth-hardening-s3.md`.

## Commands and Outputs

### `pnpm verify`
```text
$ pnpm build && pnpm typecheck && pnpm lint && pnpm format:check && pnpm check:pins && pnpm test && pnpm test:e2e && pnpm secrets:scan
✓ Compiled successfully in 22.3s
✓ Generating static pages using 3 workers (9/9) in 1753ms
$ tsc6 --noEmit
$ eslint .
$ prettier --check .
All matched files use Prettier code style!
$ node scripts/check-pins.mjs
All dependencies in package.json are pinned to exact versions.
$ vitest run
 Test Files  6 passed (6)
      Tests  20 passed (20)
$ playwright test
  1 skipped
  23 passed (1.4m)
$ node scripts/secrets-scan.mjs
Secret scan passed: 0 findings.
```
Exit code: `0`.

## Done When Checklist
- `Origin`/`Host` + `Sec-Fetch-Site` CSRF validation on all mutating auth POST routes — **PASS** (`tests/unit/f-01-auth-stage3.test.ts`)
- `__Host-sabi_session` cookie prefix in production — **PASS** (`tests/unit/f-01-auth-stage3.test.ts`)
- `Cache-Control: no-store` on `/api/auth/me` and auth routes — **PASS** (`tests/unit/f-01-auth-stage3.test.ts`)
- HTTP security headers (`CSP`, `X-Frame-Options`, `nosniff`, `Referrer-Policy`, `Permissions-Policy`, `HSTS`) in `next.config.ts` — **PASS** (`tests/unit/f-01-auth-stage3.test.ts` + live Playwright E2E)
- `pnpm verify` exits `0` & `pnpm secrets:scan` exits `0` — **PASS**

## Permissions Requested
- Stage 4 requires explicit approval before modifying `prisma/schema.prisma` (adding `purpose` column to `OtpCode`).

## Open Questions Hit
- None.

## Next Piece
- Wait for Lavanya's approval for **Stage 4** (schema change to add `purpose` to `OtpCode`, expired OTP/session cleanup, per-user session cap, Nigerian phone E.164 canonicalization, and removing duplicate `normalizeContact`).
