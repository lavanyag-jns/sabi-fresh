# Plan: Piece 4 — Dashboard Shell & Shared Stub (S4, S17)

- **Feature / Screen IDs:** PRD §3.4 S4 (Chat shell), S17 (New chat empty state with 3 example questions), shared `/not-built-yet` stub for S6 (History), S8 (Study mode), S13 (Settings).
- **Files to Create / Update:**
  - `src/content/dashboard.ts` (all user-facing copy, Flesch-Kincaid grade ≤ 8)
  - `src/components/Dashboard/DashboardShell.tsx` + `DashboardShell.module.css`
  - `src/app/dashboard/page.tsx`
  - `src/app/not-built-yet/page.tsx` + `src/app/not-built-yet/page.module.css`
  - `tests/unit/copy-grade.test.ts` (include `dashboardContent`)
  - `tests/e2e/dashboard.e2e.ts` (layout, navigation, mobile menu, axe-core 0 violations on `/dashboard` and `/not-built-yet`)
- **Design Rules:** Strict `#000000` / `#ffffff` via `src/styles/tokens.css`, ≥ 44px tap targets, outline-only focus, no placeholders, zero raw text in `.tsx`, functions ≤ 40 lines, files ≤ 300 lines.
- **Paid calls needed:** None.
