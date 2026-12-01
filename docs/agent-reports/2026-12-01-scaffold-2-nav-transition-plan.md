# Plan: Set Header Nav Link Hover Transition to 1s

- Feature ID: scaffold-2 (PRD §3.4 header navigation, PRD §4.1 accessibility)
- Applicable "Done when" lines:
  - Header navigation links transition color and background-color over `1s` on hover using a token in `src/styles/tokens.css`.
  - Reduced-motion preference (`prefers-reduced-motion: reduce`) continues to disable transitions.
  - Playwright E2E test verifies `1s` transition duration and final inverted hover colors across all header nav links.
  - `pnpm verify` exits 0.
- EC and OQ IDs touched: None.
- Files to change:
  - `docs/agent-reports/2026-12-01-scaffold-2-nav-transition-plan.md`
  - `src/styles/tokens.css`
  - `src/components/Header/Header.module.css`
  - `tests/e2e/home.e2e.ts`
  - `tests/e2e/marketing.e2e.ts` (wait for 1s hover transition to settle before axe check)
  - `playwright.config.ts` (use dedicated port `3001` with `next start` so Playwright does not collide with local `pnpm dev` on port `3000`)
- Paid calls needed: none.
