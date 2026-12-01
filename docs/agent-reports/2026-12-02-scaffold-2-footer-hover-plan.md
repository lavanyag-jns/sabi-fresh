# Plan: Mild Hover Interaction for Footer Links

- Feature ID: scaffold-2 (PRD §3.4 footer)
- Applicable "Done when" lines:
  - Footer links no longer use the header's solid-black fill inversion on hover or active states.
  - Hovering a footer link triggers a mild underline fade-in (`text-decoration-color` over `--transition-fast`), keeping pure black-and-white contrast and zero layout shift.
  - Active footer link displays a subtle underline and semibold weight instead of a black block.
  - Playwright E2E test verifies the mild footer styling and passes axe accessibility with 0 violations.
  - `pnpm verify` exits 0.
- EC and OQ IDs touched: None.
- Files to change:
  - `docs/agent-reports/2026-12-02-scaffold-2-footer-hover-plan.md`
  - `src/components/Footer/Footer.module.css`
  - `tests/e2e/marketing.e2e.ts`
- Paid calls needed: none.
