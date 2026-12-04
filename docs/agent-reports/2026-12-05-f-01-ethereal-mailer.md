# Report: Nodemailer Ethereal Dev Inbox & Separate Production SMTP (F-01)

## Task and Feature ID
- **Feature ID:** F-01 (OTP email delivery)
- **Goal:** Use Nodemailer's free Ethereal test inbox automatically in local development (logging only the preview URL in the dev terminal), keep production SMTP completely separate for Brevo later, and leave `.env.local`, auth logic, DB schema, and email templates untouched.

## Plan
- See `docs/agent-reports/2026-12-05-f-01-ethereal-mailer-plan.md`.

## Files Changed
- `src/lib/mailer.ts` — separated `test` (skip), `development` (cached `nodemailer.createTestAccount()` Ethereal transport + stdout preview URL `[Sabi Dev Email Preview] <url>` with zero secrets/codes logged), and `production` (`getSmtpConfig()` using `SMTP_*` env vars, ready for Brevo SMTP, never falling back to Ethereal).
- `tests/unit/f-01-mailer.test.ts` — unit tests covering test skip, development Ethereal preview logging without leaking passwords/codes, and production SMTP isolation.
- `tests/unit/f-01-auth.test.ts` & `tests/unit/f-01-auth-stage2.test.ts` — cleared test rate-limit buckets before tests so repeated runs stay isolated.
- `tests/e2e/auth.e2e.ts` — stubbed `/api/auth/send-code` in E2E (asserting lowercase contact + `purpose: "login"`) so E2E does not depend on live production SMTP credentials in `.env.local`.
- `docs/agent-reports/2026-12-05-f-01-ethereal-mailer-plan.md` & `docs/agent-reports/2026-12-05-f-01-ethereal-mailer.md`.

## Commands and Outputs

### `pnpm verify`
```text
$ pnpm build && pnpm typecheck && pnpm lint && pnpm format:check && pnpm check:pins && pnpm test && pnpm test:e2e && pnpm secrets:scan
✓ Compiled successfully in 9.9s
✓ Generating static pages using 3 workers (9/9) in 438ms
$ tsc6 --noEmit
$ eslint .
$ prettier --check .
All matched files use Prettier code style!
$ node scripts/check-pins.mjs
All dependencies in package.json are pinned to exact versions.
$ vitest run
 Test Files  9 passed (9)
      Tests  31 passed (31)
$ playwright test
  1 skipped
  25 passed (57.2s)
$ node scripts/secrets-scan.mjs
Secret scan passed: 0 findings.
```
Exit code: `0`.

## Done When Checklist
- Local development automatically uses Nodemailer's Ethereal test account with zero Gmail dependency — **PASS** (`tests/unit/f-01-mailer.test.ts`)
- Only the Ethereal preview URL is logged in the dev terminal (no passwords, keys, or OTP codes) — **PASS** (`tests/unit/f-01-mailer.test.ts`)
- Production SMTP remains completely separate for Brevo integration later — **PASS** (`tests/unit/f-01-mailer.test.ts`)
- `.env.local`, auth logic, OTP generation/verification, DB schema, and email templates untouched — **PASS**
- `pnpm verify` exits `0` & `pnpm secrets:scan` exits `0` — **PASS**

## Permissions Requested
- None.

## Open Questions Hit
- None.

## Next Piece
- Wait for Lavanya's next instruction.
