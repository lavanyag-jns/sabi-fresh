# Plan: Trim Whitespace on Blur and Submit in All Auth Input Fields

- Feature ID: F-01 (PRD §3.4 S2)
- Applicable "Done when" lines:
  - `#auth-contact` and `#auth-code` trim leading/trailing whitespace on `blur`.
  - `handleSendCode` and `handleSubmit` trim input values before calling the auth API routes (alongside Zod `.trim()` server-side).
  - Playwright E2E test verifies padded input values are trimmed cleanly on blur for both fields.
  - `pnpm verify` exits 0.
- EC and OQ IDs touched: None.
- Files to change:
  - `docs/agent-reports/2026-12-04-f-01-trim-inputs-plan.md`
  - `src/components/AuthForm/AuthFields.tsx`
  - `src/components/AuthForm/AuthForm.tsx`
  - `tests/e2e/auth.e2e.ts`
- Paid calls needed: none.
