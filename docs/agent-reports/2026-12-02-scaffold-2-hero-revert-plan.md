# Plan: Revert Hero Section Layout and Description

- Feature ID: scaffold-2 (PRD §3.4 home hero)
- Applicable "Done when" lines:
  - Hero section returns to centered layout (`justify-content: center`, `align-items: center`, `text-align: center`, centered `.ctaGroup`) and unwrapped single-string description.
  - App-wide Google Sans typography, responsive letter-spacing, and all header changes remain intact.
  - `tests/e2e/home.e2e.ts` updated accordingly and passes axe accessibility checks with 0 violations.
  - `pnpm verify` exits 0.
- EC and OQ IDs touched: None.
- Files to change:
  - `docs/agent-reports/2026-12-02-scaffold-2-hero-revert-plan.md`
  - `src/app/page.module.css`
  - `src/content/home.ts`
  - `src/app/HomeClient.tsx`
  - `tests/e2e/home.e2e.ts`
- Paid calls needed: none.
