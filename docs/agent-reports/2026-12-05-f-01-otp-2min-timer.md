# Report: 2-Minute OTP Expiry & Live UI Countdown Timer (F-01)

## Task and Feature ID
- **Feature ID:** F-01 (Sign up and Log in OTP verification)
- **Goal:** Set all auth OTP codes to expire in 2 minutes on the server and email, and display a live `2:00` countdown timer in both auth forms whenever a code is sent.

## Plan
- See `docs/agent-reports/2026-12-05-f-01-otp-2min-timer-plan.md`.

## Files Changed
- `src/lib/auth.ts` — updated `OTP_TTL_MS` from 10 minutes to `2 * 60 * 1000` (2 minutes) and exported `OTP_TTL_SECONDS = 120`.
- `src/content/email.ts` — updated `otpExpiry` copy to `"This code expires in 2 minutes. Do not share it with anyone."`.
- `src/content/auth.ts` — added `codeExpiresPrefix` (`"Code expires in"`) and `codeExpiredNotice` (`"Code expired. Request a new code."`).
- `src/app/api/auth/send-code/route.ts` — returned `expiresInSeconds: OTP_TTL_SECONDS` in the JSON response.
- `src/components/AuthForm/authClient.ts`, `useRetryCooldown.ts`, `AuthFields.tsx`, `AuthForm.tsx` — added `useCodeExpiryTimer()` (`MM:SS` countdown from `2:00` → `0:00`, switching to `Code expired. Request a new code.` at zero) and rendered it in `CodeField` across both Sign up and Log in forms.
- `vitest.config.ts` — set `fileParallelism: false` to prevent cross-file PGlite contention in local unit tests.
- `tests/unit/f-01-auth.test.ts` & `tests/e2e/auth.e2e.ts` — updated OTP expiry tests for 2 minutes and verified the live `Code expires in 2:00` / `1:59` timer in both Mobile and Desktop Chrome.
- `docs/agent-reports/2026-12-05-f-01-otp-2min-timer-plan.md` & `docs/agent-reports/2026-12-05-f-01-otp-2min-timer.md`.

## Commands and Outputs

### `pnpm verify`
```text
$ pnpm build && pnpm typecheck && pnpm lint && pnpm format:check && pnpm check:pins && pnpm test && pnpm test:e2e && pnpm secrets:scan
✓ Compiled successfully in 14.0s
✓ Generating static pages using 3 workers (9/9) in 692ms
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
  25 passed (41.8s)
$ node scripts/secrets-scan.mjs
Secret scan passed: 0 findings.
```
Exit code: `0`.

## Done When Checklist
- All auth OTP codes expire in 2 minutes (`120` seconds) server-side — **PASS** (`tests/unit/f-01-auth.test.ts`)
- Email copy reflects 2-minute expiry — **PASS** (`tests/unit/f-01-auth.test.ts`, `copy-grade.test.ts`)
- Live `2:00` countdown timer displayed in both Sign up and Log in forms when a code is sent — **PASS** (`tests/e2e/auth.e2e.ts`)
- `pnpm verify` exits `0` & `pnpm secrets:scan` exits `0` — **PASS**

## Permissions Requested
- None.

## Open Questions Hit
- None.

## Next Piece
- Wait for Lavanya's next instruction.
