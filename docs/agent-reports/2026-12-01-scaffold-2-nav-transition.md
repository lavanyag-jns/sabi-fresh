# Report: 2026-12-01-scaffold-2-nav-transition

## Task and Feature ID
- Task: Set header navigation link hover transition duration to `1s`
- Feature ID: scaffold-2 (PRD §3.4 header navigation, PRD §4.1 accessibility)
- Branch: `piece/scaffold-2-marketing`

## Plan
- Added `--transition-nav-hover: 1s ease;` in `src/styles/tokens.css`.
- Updated `.navBtn` in `src/components/Header/Header.module.css` to transition `background-color` and `color` using `var(--transition-nav-hover)` while preserving `@media (prefers-reduced-motion: reduce)`.
- Updated `tests/e2e/home.e2e.ts` to assert `transition-duration: 1s, 1s` on every header nav link alongside the hover color checks.
- Updated `tests/e2e/marketing.e2e.ts` to wait for the `1s` hover transition to settle before running the axe accessibility check.
- Updated `playwright.config.ts` to run `next start` on dedicated port `3001` so E2E tests do not collide with a running local `pnpm dev` server on port `3000`.

## Files changed
- `src/styles/tokens.css`: Added `--transition-nav-hover: 1s ease;`.
- `src/components/Header/Header.module.css`: Updated `.navBtn` transition to use `var(--transition-nav-hover)`.
- `tests/e2e/home.e2e.ts`: Added assertion for `transition-duration: 1s, 1s` on each header nav link.
- `tests/e2e/marketing.e2e.ts`: Waited for hovered nav button transition to settle before axe check.
- `playwright.config.ts`: Switched Playwright webServer to `next start -H 127.0.0.1 -p 3001` on port `3001`.
- `docs/agent-reports/2026-12-01-scaffold-2-nav-transition-plan.md` & `docs/agent-reports/2026-12-01-scaffold-2-nav-transition.md`: Plan and completion report.

## Commands and outputs
```
$ pnpm build && pnpm typecheck && pnpm lint && pnpm format:check && pnpm check:pins && pnpm test && pnpm test:e2e && pnpm secrets:scan
$ next build
▲ Next.js 16.2.12 (Turbopack)

  Creating an optimized production build ...
✓ Compiled successfully in 5.3s
  Running TypeScript ...
  Finished TypeScript in 5.2s ...
  Collecting page data using 3 workers ...
  Generating static pages using 3 workers (0/3) ...
✓ Generating static pages using 3 workers (3/3) in 250ms
  Finalizing page optimization ...

Route (app)
┌ ○ /
└ ○ /_not-found

○  (Static)  prerendered as static content

$ tsc6 --noEmit
$ eslint .
$ prettier --check .
Checking formatting...
All matched files use Prettier code style!
$ node scripts/check-pins.mjs
All dependencies in package.json are pinned to exact versions.
$ vitest run
 RUN  v5.1.2 C:/Users/91725/Desktop/sabi fresh

 ✓ tests/unit/budgets-match-prd.test.ts (3 tests) 8ms
 ✓ tests/unit/copy-grade.test.ts (1 test) 6ms
 ✓ tests/unit/no-text-in-code.test.ts (1 test) 29ms

 Test Files  3 passed (3)
      Tests  5 passed (5)
   Duration  622ms

$ playwright test

Running 16 tests using 2 workers
  1 skipped
  15 passed (19.5s)

$ node scripts/secrets-scan.mjs
Note: gitleaks not found on PATH. Running fallback secret scan...
Secret scan passed: 0 findings.
```

## Done when lines
- [x] Header navigation links transition `background-color` and `color` over `1s` on hover using `src/styles/tokens.css`: pass (verified in `tests/e2e/home.e2e.ts`)
- [x] Reduced-motion preference disables transitions: pass (`@media (prefers-reduced-motion: reduce)` preserved in `Header.module.css`)
- [x] Accessibility check passes with 0 violations across all views: pass (`AxeBuilder` in `home.e2e.ts` and `marketing.e2e.ts`)
- [x] `pnpm verify` exits 0 and `pnpm secrets:scan` finds 0 issues: pass

## Permissions requested
- None

## Open questions hit
- None

## Learn this (reading grade 8)
- **What was built:** The hover color change on each header navigation link now takes a full one second to complete. We saved this timing in our design tokens file so it is easy to tune later. We also set browser tests to run on their own port so they never clash with your live preview.
- **Everyday comparison:** It is like dimming a room light slowly over one full second instead of snapping a switch right away.
- **How to see it:** Open `http://localhost:3000` on desktop and move your mouse over "Pricing", "Testimonials", "About", or "FAQ" to watch the one-second fade between black and white.
- **3 words from this piece:**
  - *Transition duration:* How long a visual change takes from start to finish.
  - *Design token:* A named rule in one file that controls colors, sizes, or timing across the site.
  - *Test port:* A separate local address used by automated checks so they do not interrupt your preview.
- **Check before continue:** Hover over a nav link and count one second as the color fades smoothly in and out.

## Next piece
- Piece 3: Auth screens (`/login` and `/signup` with one-time code inputs, age 18+ check, and Terms box per PRD §3.4).
