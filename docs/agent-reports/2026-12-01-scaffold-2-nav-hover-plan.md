# Plan: Header Navigation Link Hover Color Interaction

- Feature ID: scaffold-2 (PRD §3.4 header navigation, PRD §4.1 accessibility)
- Applicable "Done when" lines:
  - Hovering over any navigation link in the header changes its color cleanly using design tokens from `src/styles/tokens.css`.
  - Strict pure black-and-white palette (`#000000` and `#ffffff` only) is preserved with high contrast (21:1) by inverting text and background colors on hover (`--color-nav-hover-bg`, `--color-nav-hover-text`).
  - Transition respects `prefers-reduced-motion: reduce`.
  - Zero color literals outside `src/styles/tokens.css`.
  - Automated E2E test verifies color change on hover across all header nav links and passes axe accessibility checks with 0 violations.
  - `pnpm verify` exits 0.
- EC and OQ IDs touched: None (pure UI interaction refinement on existing shell).
- Files to change:
  - `docs/agent-reports/2026-12-01-scaffold-2-nav-hover-plan.md`
  - `src/styles/tokens.css`
  - `src/components/Header/Header.module.css`
  - `tests/e2e/home.e2e.ts`
- Tests to write:
  - Playwright E2E test in `tests/e2e/home.e2e.ts` checking initial and hovered `color` and `background-color` for every header nav link (`Pricing`, `Testimonials`, `About`, `FAQ`) plus axe check in hovered state.
- Paid calls needed: none.
