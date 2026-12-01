# Plan: Remove Header Bottom Border and Add 10px Vertical Padding

- Feature ID: scaffold-2 (PRD §3.4 header)
- Applicable "Done when" lines:
  - Header renders with no bottom border (`border-bottom-style: none`).
  - Header vertical padding is increased by `10px` (`padding-top: 10px`, `padding-bottom: 10px`) using token `--space-header-y: 10px` in `src/styles/tokens.css`, and `--size-header-height` is updated to `84px` so mobile drawer and page content stay aligned.
  - Playwright E2E test verifies `border-bottom-style: none`, `padding-top: 10px`, and `padding-bottom: 10px` on the header.
  - `pnpm verify` exits 0.
- EC and OQ IDs touched: None.
- Files to change:
  - `docs/agent-reports/2026-12-01-scaffold-2-header-border-plan.md`
  - `src/styles/tokens.css`
  - `src/components/Header/Header.module.css`
  - `tests/e2e/home.e2e.ts`
- Paid calls needed: none.
