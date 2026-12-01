# Plan: Collapse Header CTA Buttons into Single "Get Started" Button

- Feature ID: scaffold-2 (PRD §3.4 header)
- Applicable "Done when" lines:
  - Header displays a single CTA button labeled "Get Started" (linking to `/signup`) instead of separate Login and Sign up buttons, on both desktop and mobile drawer.
  - Copy string lives in `src/content/nav.ts` (passes `no-text-in-code` and `copy-grade`).
  - Playwright E2E test verifies the single "Get Started" button is visible and `/login` button is no longer in the header.
  - `pnpm verify` exits 0.
- EC and OQ IDs touched: None.
- Files to change:
  - `docs/agent-reports/2026-12-01-scaffold-2-header-cta-plan.md`
  - `src/content/nav.ts`
  - `src/components/Header/Header.tsx`
  - `src/components/Header/Header.module.css`
  - `tests/e2e/home.e2e.ts`
- Paid calls needed: none.
