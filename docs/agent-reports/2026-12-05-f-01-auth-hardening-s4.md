# Report: Stage 4 — OTP Purpose, Session Lifecycle & Phone Canonicalization (F-01)

## Task and Feature ID
- **Feature ID:** F-01 (Sign up, log in, OTP & session lifecycle)
- **Goal:** Complete Stage 4 (final stage) of the login workflow security audit remediation.

## Plan
- See `docs/agent-reports/2026-12-05-f-01-auth-hardening-s4-plan.md`.

## Files Changed
- `prisma/schema.prisma` — added `purpose String @default("login")` to `OtpCode` (synced via `prisma db push` + `prisma generate`).
- `src/lib/auth-schemas.ts` — added `otpPurposeSchema` (`"login" | "signup"`), added `purpose` to `sendCodeSchema`, and canonicalized Nigerian phone numbers (`080...` and `23480...` → `+23480...`).
- `src/lib/auth-crypto.ts` — removed duplicate `normalizeContact` helper and bound `purpose` into `hashOtpCode(contact, code, purpose)`.
- `src/lib/auth.ts` — enforced `purpose` on `requestOtpCode` and `verifyOtpCode`, pruned stale `OtpCode` rows older than `LOCKOUT_MS`, pruned expired `Session` rows, capped active sessions at `MAX_ACTIVE_SESSIONS_PER_USER = 5`, and added `revokeAllUserSessions()`.
- `src/app/api/auth/send-code/route.ts`, `login/route.ts`, `signup/route.ts` — wired `purpose` through OTP request and verification.
- `src/components/AuthForm/authClient.ts`, `AuthForm.tsx` — sent active tab `mode` (`"signup" | "login"`) as `purpose` in `postSendCode`.
- `tests/unit/f-01-auth.test.ts`, `tests/unit/f-01-auth-stage4.test.ts`, `tests/e2e/auth.e2e.ts` — updated existing tests, added Stage 4 security tests, and gave live SMTP status assertion in `auth.e2e.ts` a 15s timeout.
- `docs/agent-reports/2026-12-05-f-01-auth-hardening-s4-plan.md` & `docs/agent-reports/2026-12-05-f-01-auth-hardening-s4.md`.

## Commands and Outputs

### `pnpm verify`
```text
$ pnpm build && pnpm typecheck && pnpm lint && pnpm format:check && pnpm check:pins && pnpm test && pnpm test:e2e && pnpm secrets:scan
✓ Compiled successfully in 16.8s
✓ Generating static pages using 3 workers (9/9) in 481ms
$ tsc6 --noEmit
$ eslint .
$ prettier --check .
All matched files use Prettier code style!
$ node scripts/check-pins.mjs
All dependencies in package.json are pinned to exact versions.
$ vitest run
 Test Files  7 passed (7)
      Tests  23 passed (23)
$ playwright test
  1 skipped
  23 passed (42.7s)
$ node scripts/secrets-scan.mjs
Secret scan passed: 0 findings.
```
Exit code: `0`.

## Done When Checklist
- `OtpCode.purpose` column synced & Prisma Client regenerated — **PASS**
- Signup OTP rejected on login (and vice versa) — **PASS** (`tests/unit/f-01-auth-stage4.test.ts`)
- Active sessions capped at 5 per user, expired sessions/OTPs pruned, `revokeAllUserSessions` works — **PASS** (`tests/unit/f-01-auth-stage4.test.ts`)
- Nigerian local/234 phone numbers canonicalized to E.164 & duplicate `normalizeContact` removed — **PASS** (`tests/unit/f-01-auth-stage4.test.ts`)
- `pnpm verify` exits `0` & `pnpm secrets:scan` exits `0` — **PASS**

## Permissions Requested
- None remaining (all 4 security hardening stages complete).

## Open Questions Hit
- None.

## Next Piece
- Wait for Lavanya's reply before starting Piece 4 (`/dashboard` shell + `/not-built-yet` stub).
