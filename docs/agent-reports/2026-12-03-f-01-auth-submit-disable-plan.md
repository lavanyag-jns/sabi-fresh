# Plan: Disable Auth Submit Button Until Valid Data Is Entered

- Feature ID: F-01 (PRD §3.2 F-01, §3.4 S2)
- Applicable "Done when" lines:
  - On Sign up, the submit button is disabled until a valid phone number or email, a 6-digit one-time code, and both required checkboxes (`18+` and `Terms`) are provided.
  - On Log in, the submit button is disabled until a valid phone number or email and a 6-digit one-time code are provided.
  - Disabled state uses pure black-and-white tokens (`dashed` border, `cursor: not-allowed`, zero grey).
  - Playwright E2E test verifies disabled → enabled transitions on both Sign up and Log in forms and passes axe accessibility checks with 0 violations.
  - `pnpm verify` exits 0.
- EC and OQ IDs touched: None.
- Files to change:
  - `docs/agent-reports/2026-12-03-f-01-auth-submit-disable-plan.md`
  - `src/components/AuthForm/authClient.ts`
  - `src/components/AuthForm/AuthForm.tsx`
  - `src/components/AuthForm/AuthForm.module.css`
  - `tests/e2e/auth.e2e.ts`
- Paid calls needed: none.
