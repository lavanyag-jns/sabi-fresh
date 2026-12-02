# Plan: Fix All ARIA Issues in AuthForm

- Feature ID: scaffold-3 / F-01 shell (PRD §4.1 accessibility)
- Applicable "Done when" lines:
  - `ModeTabs` implements full WAI-ARIA Tabs pattern: `role="tablist"`, `role="tab"`, `aria-selected`, `aria-controls="auth-tabpanel"`, roving `tabIndex`, and `ArrowLeft`/`ArrowRight`/`Home`/`End` keyboard navigation, paired with `<div id="auth-tabpanel" role="tabpanel" aria-labelledby={...}>`.
  - Status live region (`role="status" aria-live="polite" aria-atomic="true"`) is persistently mounted in the DOM before any status text appears.
  - `<form>` has `aria-labelledby="auth-heading"` linked to `<h1 id="auth-heading">`.
  - Playwright E2E tests verify keyboard arrow-key tab switching, roving `tabIndex`, `tabpanel` linkage, persistent `role="status"` region, named form landmark, and 0 axe violations.
  - `pnpm verify` exits 0.
- EC and OQ IDs touched: None.
- Files to change:
  - `docs/agent-reports/2026-12-02-scaffold-3-auth-aria-plan.md`
  - `src/components/AuthForm/AuthForm.tsx`
  - `src/components/AuthForm/AuthForm.module.css`
  - `tests/e2e/auth.e2e.ts`
- Paid calls needed: none.
