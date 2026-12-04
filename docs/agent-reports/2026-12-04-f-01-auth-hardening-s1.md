# Report: Stage 1 — OTP Core Security Hardening (F-01)

## Task and Feature ID
- **Feature ID:** F-01 (Sign up, log in, OTP verification)
- **Goal:** Complete Stage 1 of the login workflow security audit remediation without schema or dependency changes.

## Plan
- See `docs/agent-reports/2026-12-04-f-01-auth-hardening-s1-plan.md`.

## Files Changed
- `src/lib/auth-crypto.ts` — enforced `AUTH_SECRET.length >= 32` in production, added contact-bound `hashOtpCode(contact, code)`, and added constant-time `safeEqualHex(a, b)` using `crypto.timingSafeEqual`.
- `src/lib/auth.ts` — added 60-second `OTP_RESEND_COOLDOWN_MS`, invalidated all prior unused OTP rows inside `$transaction` when issuing a new code, made OTP consumption atomic (`updateMany` with `usedAt: null`), and made failed-attempt counting atomic (`{ increment: 1 }`) with a 15-minute rolling-window lockout across resends.
- `src/content/auth.ts` — added `resendCooldownError` (reading grade ≤ 8).
- `src/app/api/auth/send-code/route.ts` — returned `429` with `Retry-After` header and `resendCooldownError` / `lockedOutError`.
- `tests/unit/f-01-auth.test.ts` — added tests for 32-char `AUTH_SECRET` check, contact-bound OTP hashing, `safeEqualHex`, 60s resend cooldown, prior OTP invalidation, concurrent replay protection, and rolling-window lockout across resends.
- `tests/e2e/auth.e2e.ts` — used per-browser unique test email so Mobile Chrome and Desktop Chrome do not collide on the 60s resend cooldown.
- `docs/agent-reports/2026-12-04-f-01-auth-hardening-s1-plan.md` & `docs/agent-reports/2026-12-04-f-01-auth-hardening-s1.md`.

## Commands and Outputs

### `pnpm verify`
```text
$ pnpm build && pnpm typecheck && pnpm lint && pnpm format:check && pnpm check:pins && pnpm test && pnpm test:e2e && pnpm secrets:scan
✓ Compiled successfully in 22.9s
✓ Generating static pages using 3 workers (9/9) in 2.8s
$ tsc6 --noEmit
$ eslint .
$ prettier --check .
All matched files use Prettier code style!
$ node scripts/check-pins.mjs
All dependencies in package.json are pinned to exact versions.
$ vitest run
 Test Files  4 passed (4)
      Tests  13 passed (13)
$ playwright test
  1 skipped
  23 passed (1.9m)
$ node scripts/secrets-scan.mjs
Secret scan passed: 0 findings.
```
Exit code: `0`.

## Done When Checklist
- Prior unused OTPs invalidated on resend — **PASS** (`tests/unit/f-01-auth.test.ts`)
- 60s resend cooldown + 15-min rolling-window lockout across resends — **PASS** (`tests/unit/f-01-auth.test.ts`)
- Atomic OTP consumption & attempt increment (no TOCTOU replay) — **PASS** (`tests/unit/f-01-auth.test.ts`)
- Constant-time `safeEqualHex` + contact-bound `hashOtpCode` + `AUTH_SECRET.length >= 32` in prod — **PASS** (`tests/unit/f-01-auth.test.ts`)
- `pnpm verify` exits `0` & `pnpm secrets:scan` exits `0` — **PASS**
- Schema, migrations, `dev.db`, and dependencies untouched — **PASS**

## Permissions Requested
- None.

## Open Questions Hit
- None.

## Next Piece
- Wait for Lavanya's go-ahead to start **Stage 2** (IP + contact rate limiting, anti-enumeration on login/signup, and `503` on unconfigured/failed production delivery).
