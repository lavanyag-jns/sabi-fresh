# Plan: Normalize All Auth Input Fields to Lowercase Upon Submission

- Feature ID: F-01 (PRD §3.4 S2)
- Applicable "Done when" lines:
  - Submitting the auth form (`handleSubmit`) or requesting a code (`handleSendCode`) trims and converts all input fields (`contact`, `code`) to lowercase in both UI state and submitted API payload.
  - Shared Zod schemas (`contactSchema`, `otpCodeSchema`) also normalize to lowercase server-side.
  - Playwright E2E test verifies mixed-case input converts to lowercase upon submission/send-code.
  - `pnpm verify` exits 0.
- EC and OQ IDs touched: None.
- Files to change:
  - `docs/agent-reports/2026-12-04-f-01-lowercase-submit-plan.md`
  - `src/lib/auth-schemas.ts`
  - `src/components/AuthForm/AuthForm.tsx`
  - `tests/e2e/auth.e2e.ts`
- Paid calls needed: none.
