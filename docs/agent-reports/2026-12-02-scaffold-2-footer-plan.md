# Plan: Simple Functional Footer with Policy Links

- Feature ID: scaffold-2 (PRD §3.4 footer and legal policy links, PRD §4.1 accessibility)
- Applicable "Done when" lines:
  - Footer renders below `<main>` with functional links for `Privacy Policy`, `Terms & Services`, and `Refund Policy`.
  - Clicking each footer link conditionally renders the corresponding policy view on `/` (keeping root URL `/` invariant), scrolls to top, and dynamically updates `<title>` (`Privacy Policy | Sabi`, `Terms & Services | Sabi`, `Refund Policy | Sabi`).
  - Pure black-and-white tokens only (`src/styles/tokens.css`), 44px minimum touch targets, all copy in `src/content/`.
  - Unit tests (`copy-grade`, `no-text-in-code`) and Playwright E2E tests (including axe accessibility with 0 violations) pass.
  - `pnpm verify` exits 0.
- EC and OQ IDs touched: None.
- Files to change:
  - `docs/agent-reports/2026-12-02-scaffold-2-footer-plan.md`
  - `src/content/footer.ts`
  - `src/content/marketing.ts`
  - `src/components/Footer/Footer.tsx`
  - `src/components/Footer/Footer.module.css`
  - `src/app/HomeClient.tsx`
  - `tests/unit/copy-grade.test.ts`
  - `tests/e2e/marketing.e2e.ts`
- Paid calls needed: none.
