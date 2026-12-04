# Plan: Brand-Consistent Sabi 6-Digit Code Email Template

- Feature ID: F-01 (PRD §3.2 F-01, §4.1 accessibility reading grade <= 8)
- Applicable "Done when" lines:
  - Straightforward 6-digit code email copy works for both new and returning users and lives in `src/content/email.ts` (passes `copy-grade.test.ts`).
  - `src/lib/email-template.ts` generates both plain-text and pure black-and-white HTML matching Sabi's visual brand (`#000000` / `#ffffff`, Google Sans fallback stack, bold wordmark, bordered 6-digit code box, 10-minute expiry, security note, Sabi tagline).
  - `src/lib/mailer.ts` sends both `text` and `html` via `buildOtpEmail(code)`.
  - Unit test in `tests/unit/f-01-auth.test.ts` verifies subject, plain text, and HTML output.
  - `pnpm verify` exits 0.
- EC and OQ IDs touched: None.
- Files to change:
  - `docs/agent-reports/2026-12-04-f-01-otp-email-template-plan.md`
  - `src/content/email.ts`
  - `src/lib/email-template.ts`
  - `src/lib/mailer.ts`
  - `tests/unit/copy-grade.test.ts`
  - `tests/unit/f-01-auth.test.ts`
- Paid calls needed: none.
