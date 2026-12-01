# Plan: Wrap Hero Description Text at "You can"

- Feature ID: scaffold-2 (PRD §3.4 home hero)
- Applicable "Done when" lines:
  - Hero description wraps cleanly onto a new line starting at `"You can check every source."`.
  - All user-facing strings stay in `src/content/home.ts` (passes `copy-grade` and `no-text-in-code`).
  - Playwright E2E test verifies the line break before `"You can check every source."`.
  - `pnpm verify` exits 0.
- EC and OQ IDs touched: None.
- Files to change:
  - `docs/agent-reports/2026-12-02-scaffold-2-hero-desc-wrap-plan.md`
  - `src/content/home.ts`
  - `src/app/HomeClient.tsx`
  - `tests/e2e/home.e2e.ts`
- Paid calls needed: none.
