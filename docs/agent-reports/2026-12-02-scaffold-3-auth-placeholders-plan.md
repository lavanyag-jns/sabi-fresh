# Plan: Remove Placeholders from Auth Input Fields

- Feature ID: scaffold-3 / F-01 shell (PRD §3.4 S2)
- Applicable "Done when" lines:
  - Both input fields (`#auth-contact` and `#auth-code`) in `AuthForm` have no `placeholder` attribute.
  - Unused placeholder strings are removed from `src/content/auth.ts`.
  - Playwright E2E test verifies neither input has a `placeholder` attribute.
  - `pnpm verify` exits 0.
- EC and OQ IDs touched: None.
- Files to change:
  - `docs/agent-reports/2026-12-02-scaffold-3-auth-placeholders-plan.md`
  - `src/content/auth.ts`
  - `src/components/AuthForm/AuthForm.tsx`
  - `tests/e2e/auth.e2e.ts`
- Paid calls needed: none.
