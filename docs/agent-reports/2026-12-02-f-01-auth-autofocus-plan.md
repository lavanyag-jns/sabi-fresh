# Plan: Implement Autofocus on All Auth Forms

- Feature ID: F-01 (PRD §3.4 S2 Sign-up and login)
- Applicable "Done when" lines:
  - The first input field (`#auth-contact`) in both the Sign up and Log in forms automatically receives focus when `/auth` loads and when switching between forms.
  - Playwright E2E test verifies `toBeFocused()` on `#auth-contact` on initial load (Sign up) and after switching to Log in and back to Sign up.
  - `pnpm verify` exits 0.
- EC and OQ IDs touched: None.
- Files to change:
  - `docs/agent-reports/2026-12-02-f-01-auth-autofocus-plan.md`
  - `src/components/AuthForm/AuthFields.tsx`
  - `tests/e2e/auth.e2e.ts`
- Paid calls needed: none.
