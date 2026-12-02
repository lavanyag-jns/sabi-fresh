# Plan: Remove Signup Subtitle Copy from Auth Page

- Feature ID: scaffold-3 / F-01 shell (PRD §3.4 S2)
- Applicable "Done when" lines:
  - `"Use your phone or email. No password is needed."` is removed from `src/content/auth.ts` and no longer rendered on `/signup`.
  - Playwright E2E test verifies the text is absent on `/signup`.
  - `pnpm verify` exits 0.
- EC and OQ IDs touched: None.
- Files to change:
  - `docs/agent-reports/2026-12-02-scaffold-3-auth-subtitle-plan.md`
  - `src/content/auth.ts`
  - `src/components/AuthForm/AuthForm.tsx`
  - `tests/e2e/auth.e2e.ts`
- Paid calls needed: none.
