# Report: Stage 2 — Rate Limiting, Anti-Enumeration & Delivery Safety (F-01)

## Task and Feature ID
- **Feature ID:** F-01 (Sign up, log in, OTP verification)
- **Goal:** Complete Stage 2 of the login workflow security audit remediation without schema or dependency changes.

## Plan
- See `docs/agent-reports/2026-12-05-f-01-auth-hardening-s2-plan.md`.

## Files Changed
- `src/lib/rate-limit.ts` — new sliding-window IP + contact rate limiter with bounded bucket pruning and `Retry-After` calculation.
- `src/content/auth.ts` — added `rateLimitedError` and `deliveryUnavailableError` (reading grade ≤ 8).
- `src/app/api/auth/send-code/route.ts` — enforced IP + contact rate limiting (`429` + `Retry-After`) and returned `503` in production when phone SMS is unconfigured or SMTP delivery fails/is unconfigured.
- `src/app/api/auth/login/route.ts` — enforced IP + contact rate limiting and moved `verifyOtpCode()` before `db.user.findUnique()` to prevent unauthenticated account enumeration.
- `src/app/api/auth/signup/route.ts` — enforced IP + contact rate limiting and moved `verifyOtpCode()` before `db.user.findUnique()` to prevent unauthenticated account enumeration.
- `tests/unit/f-01-auth-stage2.test.ts` — unit tests for sliding-window rate limits, anti-enumeration on login/signup, and `503` production delivery safety.
- `docs/agent-reports/2026-12-05-f-01-auth-hardening-s2-plan.md` & `docs/agent-reports/2026-12-05-f-01-auth-hardening-s2.md`.

## Commands and Outputs

### `pnpm verify`
```text
$ pnpm build && pnpm typecheck && pnpm lint && pnpm format:check && pnpm check:pins && pnpm test && pnpm test:e2e && pnpm secrets:scan
✓ Compiled successfully in 22.8s
✓ Generating static pages using 3 workers (9/9) in 854ms
$ tsc6 --noEmit
$ eslint .
$ prettier --check .
All matched files use Prettier code style!
$ node scripts/check-pins.mjs
All dependencies in package.json are pinned to exact versions.
$ vitest run
 Test Files  5 passed (5)
      Tests  16 passed (16)
$ playwright test
  1 skipped
  23 passed (49.4s)
$ node scripts/secrets-scan.mjs
Secret scan passed: 0 findings.
```
Exit code: `0`.

## Done When Checklist
- IP + contact rate limiting on `send-code`, `login`, `signup` — **PASS** (`tests/unit/f-01-auth-stage2.test.ts`)
- Anti-enumeration: OTP verified before user lookup on `login` and `signup` — **PASS** (`tests/unit/f-01-auth-stage2.test.ts`)
- Production `503` when SMS or SMTP delivery is unconfigured/fails — **PASS** (`tests/unit/f-01-auth-stage2.test.ts`)
- `pnpm verify` exits `0` & `pnpm secrets:scan` exits `0` — **PASS**

## Permissions Requested
- None.

## Open Questions Hit
- None.

## Next Piece
- Wait for Lavanya's go-ahead to start **Stage 3** (`Origin`/`Host` CSRF validation on mutating auth POST routes, `__Host-` session cookie prefix in production, `Cache-Control: no-store`, and HTTP security headers in `next.config.ts`).
