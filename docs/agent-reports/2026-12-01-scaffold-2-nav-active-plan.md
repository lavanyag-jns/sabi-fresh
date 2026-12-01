# Plan: Active Header Nav Link Black Background, White Text, No Underline

- Feature ID: scaffold-2 (PRD §3.4 header navigation, PRD §4.1 accessibility)
- Applicable "Done when" lines:
  - Active header nav link displays black background (`--color-nav-active-bg`) and white text (`--color-nav-active-text`).
  - Underline effect is removed (`text-decoration: none`) on active nav links.
  - Zero color literals outside `src/styles/tokens.css`.
  - Playwright E2E test verifies active nav link colors and `text-decoration-line: none` (even when not hovered) and passes axe accessibility checks with 0 violations.
  - `pnpm verify` exits 0.
- EC and OQ IDs touched: None.
- Files to change:
  - `docs/agent-reports/2026-12-01-scaffold-2-nav-active-plan.md`
  - `src/styles/tokens.css`
  - `src/components/Header/Header.module.css`
  - `tests/e2e/marketing.e2e.ts`
- Paid calls needed: none.
