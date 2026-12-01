# Plan: Left-Align Hero Section to Header Brand Logo

- Feature ID: scaffold-2 (PRD §3.4 home hero)
- Applicable "Done when" lines:
  - Everything inside the hero section (headline, subheadline, CTA buttons) is left-aligned (`align-items: flex-start`, `text-align: left`, `justify-content: flex-start`).
  - Hero horizontal padding matches `.header` horizontal padding (`var(--space-4)` on mobile, `var(--space-8)` on desktop) so the hero content's left edge aligns with the brand logo in the header.
  - Playwright E2E test verifies that `h1` left coordinate matches the header brand logo's left coordinate on both mobile and desktop viewports.
  - `pnpm verify` exits 0.
- EC and OQ IDs touched: None.
- Files to change:
  - `docs/agent-reports/2026-12-01-scaffold-2-hero-left-align-plan.md`
  - `src/app/page.module.css`
  - `tests/e2e/home.e2e.ts`
- Paid calls needed: none.
