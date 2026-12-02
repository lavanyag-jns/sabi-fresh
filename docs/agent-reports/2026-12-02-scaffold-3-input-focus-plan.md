# Plan: Outline-Only Focus Interaction for All Input Fields

- Feature ID: scaffold-3 / F-01 shell (PRD §4.1 accessibility)
- Applicable "Done when" lines:
  - Focusing any `input`, `textarea`, or `select` anywhere in the app shows only a clean offset `outline` (`var(--size-border-focus) solid var(--color-focus)` with `outline-offset: 2px`) and `box-shadow: none`, without thickening or adding a border stroke.
  - Playwright E2E test verifies focused input has `outline-style: solid`, `outline-width: 2px`, `outline-offset: 2px`, `border-top-width: 1px`, and `box-shadow: none`.
  - `pnpm verify` exits 0.
- EC and OQ IDs touched: None.
- Files to change:
  - `docs/agent-reports/2026-12-02-scaffold-3-input-focus-plan.md`
  - `src/app/globals.css`
  - `tests/e2e/auth.e2e.ts`
- Paid calls needed: none.
