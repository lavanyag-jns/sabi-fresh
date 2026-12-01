# Plan: Apply Google Sans Font & Compact Responsive Letter Spacing (< -0.35px)

- Feature ID: scaffold-2 (PRD §3.4 typography, PRD §4.1 responsiveness & accessibility)
- Applicable "Done when" lines:
  - Whole app uses `Google Sans` via `next/font/google` (`--font-google-sans` wired into `--font-family` in `src/styles/tokens.css`).
  - Letter spacing is compact, dynamically responsive via CSS `clamp(...)` using viewport units, and strictly below `-0.35px` across all viewport sizes (`--letter-spacing-base` and `--letter-spacing-heading`).
  - Form controls and buttons inherit both `font-family` and `letter-spacing`.
  - Playwright E2E test verifies Google Sans font family and computed letter-spacing `< -0.35px` on both mobile and desktop viewports, and axe passes with 0 violations.
  - `pnpm verify` exits 0.
- EC and OQ IDs touched: None.
- Files to change:
  - `docs/agent-reports/2026-12-01-scaffold-2-typography-plan.md`
  - `src/app/layout.tsx`
  - `src/styles/tokens.css`
  - `src/app/globals.css`
  - `src/app/page.module.css`
  - `tests/e2e/home.e2e.ts`
- Paid calls needed: none.
