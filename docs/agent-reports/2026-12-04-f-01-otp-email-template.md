# Report: 2026-12-04-f-01-otp-email-template

## Task and Feature ID
- Task: Draft and wire a straightforward, brand-consistent 6-digit code email for new and returning Sabi users
- Feature ID: F-01 (PRD §3.2 F-01, §4.1 accessibility reading grade <= 8)
- Branch: `piece/scaffold-3-auth`

## Plan
- Added plain-language email copy in `src/content/email.ts` (included in `tests/unit/copy-grade.test.ts` to enforce reading grade <= 8).
- Created `src/lib/email-template.ts` generating both plain-text and pure black-and-white (`#000000` / `#ffffff`) HTML matching Sabi's visual identity (bold Sabi wordmark, Google Sans stack, compact heading tracking, bordered 6-digit code box, 10-minute expiry & safety note, Sabi tagline).
- Updated `src/lib/mailer.ts` to send both `text` and `html` from `buildOtpEmail(code)`.
- Added unit test in `tests/unit/f-01-auth.test.ts` verifying subject, 6-digit code, expiry, brand name, and black-and-white HTML output.

## Files changed
- `src/content/email.ts`: Straightforward Sabi OTP email strings (reading grade <= 8).
- `src/lib/email-template.ts`: Plain-text and pure black-and-white HTML OTP email builder.
- `src/lib/mailer.ts`: Wired `buildOtpEmail(code)` into `sendOtpEmail`.
- `tests/unit/copy-grade.test.ts` & `tests/unit/f-01-auth.test.ts`: Added reading-grade coverage and OTP email template unit test.
- `docs/agent-reports/2026-12-04-f-01-otp-email-template-plan.md` & `docs/agent-reports/2026-12-04-f-01-otp-email-template.md`: Plan and completion report.

## Commands and outputs
```
$ pnpm build && pnpm typecheck && pnpm lint && pnpm format:check && pnpm check:pins && pnpm test && pnpm test:e2e && pnpm secrets:scan
✓ Compiled successfully in 16.5s
Finished TypeScript in 9.2s
$ tsc6 --noEmit
$ eslint .
$ prettier --check . — All matched files use Prettier code style!
$ node scripts/check-pins.mjs — All dependencies in package.json are pinned to exact versions.
$ vitest run — Test Files 4 passed (4), Tests 12 passed (12)
$ playwright test — 23 passed, 1 skipped (1.4m)
$ node scripts/secrets-scan.mjs — Secret scan passed: 0 findings.
```

## Done when lines
- [x] Straightforward copy for new and returning users stored in `src/content/email.ts` and passes reading grade <= 8: pass (`copy-grade.test.ts`)
- [x] Brand-consistent pure black-and-white HTML + plain-text email template wired into `src/lib/mailer.ts`: pass (`f-01-auth.test.ts`)
- [x] `pnpm verify` exits 0 and `pnpm secrets:scan` finds 0 issues: pass

## Permissions requested
- None

## Open questions hit
- None

## Learn this (reading grade 8)
- **What was built:** Every 6-digit sign-in code sent by Sabi now arrives in a crisp, pure black-and-white email matching the app's exact look — bold Sabi header, large bordered code box, clear 10-minute expiry note, and plain-text fallback for simple mail clients.
- **Everyday comparison:** It is like sending an official university slip printed on clean white card stock with bold black type so the code is impossible to miss.
- **How to see it:** Run `pnpm dev`, open `http://localhost:3000/auth`, enter your email, and click "Send code" to receive the branded email right in your inbox.
- **3 words from this piece:**
  - *Multipart email:* Sending both a styled HTML version and a plain-text fallback in the same message.
  - *Inline styles:* CSS written directly on HTML tags because email apps ignore external stylesheets.
  - *Wordmark:* A brand's name styled cleanly in typography as its logo.
- **Check before continue:** Request a code on `/auth` with your email to preview the finished black-and-white Sabi email in your inbox.

## Next piece
- Piece 4: Dashboard shell (`/dashboard`) with sidebar, empty chat area, non-functional chat input, and `/not-built-yet` shared stub.
