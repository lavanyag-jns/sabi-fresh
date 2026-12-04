# Plan: Inline Email Validation Message on Auth Contact Input

- Feature ID: F-01 (PRD §3.4 S2, §4.1 accessibility)
- Applicable "Done when" lines:
  - When a user starts typing an email address (contains a letter or `@`) that is not yet valid, an inline message `"Enter a valid email address"` appears immediately below `#auth-contact`, linked via `aria-describedby` and `aria-invalid="true"`.
  - The moment a valid email address is entered, the inline message disappears immediately.
  - Phone number input (digits/symbols only) does not trigger the email-specific error.
  - Copy lives in `src/content/auth.ts`; pure black-and-white tokens only; 0 axe accessibility violations.
  - `pnpm verify` exits 0.
- EC and OQ IDs touched: None.
- Files to change:
  - `docs/agent-reports/2026-12-04-f-01-inline-email-validation-plan.md`
  - `src/content/auth.ts`
  - `src/components/AuthForm/authClient.ts`
  - `src/components/AuthForm/AuthFields.tsx`
  - `src/components/AuthForm/AuthForm.module.css`
  - `tests/e2e/auth.e2e.ts`
- Paid calls needed: none.
