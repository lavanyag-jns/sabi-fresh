# Report: 2026-12-01-scaffold-2-hero-left-align

## Task and Feature ID
- Task: Left-align hero section contents to align with the brand logo in the header
- Feature ID: scaffold-2 (PRD §3.4 home hero)
- Branch: `piece/scaffold-2-marketing`

## Plan
- Updated `.hero`, `.heroContent`, and `.ctaGroup` in `src/app/page.module.css` to left-align (`justify-content: flex-start`, `align-items: flex-start`, `text-align: left`).
- Matched `.hero` horizontal padding on desktop (`padding: var(--space-6) var(--space-8)`) and mobile (`padding: var(--space-6) var(--space-4)`) to `.header` so the left edge of the hero content aligns with the Sabi brand logo.
- Added Playwright bounding-box alignment assertions in `tests/e2e/home.e2e.ts` verifying `h1` and primary CTA `x` coordinates match the header logo on both mobile and desktop viewports.

## Files changed
- `src/app/page.module.css`: Left-aligned `.hero`, `.heroContent`, and `.ctaGroup` and matched `.hero` horizontal padding to `.header`.
- `tests/e2e/home.e2e.ts`: Added bounding-box `x` alignment assertions against the header brand logo.
- `docs/agent-reports/2026-12-01-scaffold-2-hero-left-align-plan.md` & `docs/agent-reports/2026-12-01-scaffold-2-hero-left-align.md`: Plan and completion report.

## Commands and outputs
```
$ pnpm build && pnpm typecheck && pnpm lint && pnpm format:check && pnpm check:pins && pnpm test && pnpm test:e2e && pnpm secrets:scan
$ next build
▲ Next.js 16.2.12 (Turbopack)

  Creating an optimized production build ...
✓ Compiled successfully in 15.6s
  Running TypeScript ...
  Finished TypeScript in 14.4s ...
  Collecting page data using 3 workers ...
  Generating static pages using 3 workers (0/3) ...
✓ Generating static pages using 3 workers (3/3) in 366ms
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
 ✓ tests/unit/copy-grade.test.ts (1 test) 4ms
 ✓ tests/unit/no-text-in-code.test.ts (1 test) 37ms

 Test Files  3 passed (3)
      Tests  5 passed (5)
   Duration  744ms

$ playwright test

Running 16 tests using 2 workers
  1 skipped
  15 passed (27.5s)

$ node scripts/secrets-scan.mjs
Note: gitleaks not found on PATH. Running fallback secret scan...
Secret scan passed: 0 findings.
```

## Done when lines
- [x] Everything inside the hero section (headline, subheadline, CTA buttons) is left-aligned: pass (`src/app/page.module.css`)
- [x] Hero content left edge aligns with the brand logo in the header on both mobile and desktop: pass (verified via bounding-box `x` check in `tests/e2e/home.e2e.ts`)
- [x] Accessibility check passes with 0 violations: pass (`AxeBuilder`)
- [x] `pnpm verify` exits 0 and `pnpm secrets:scan` finds 0 issues: pass

## Permissions requested
- None

## Open questions hit
- None

## Learn this (reading grade 8)
- **What was built:** All text and buttons inside the hero section now line up neatly on the left side. Their left edge sits right below the Sabi brand logo in the header on both phone and desktop screens.
- **Everyday comparison:** It is like lining up the title and paragraphs of a letter along the same left margin as the letterhead at the top.
- **How to see it:** Open `http://localhost:3000` and look straight down from the left edge of the "Sabi" logo — the headline, description, and buttons all start along that same vertical line.
- **3 words from this piece:**
  - *Left-aligned:* Placed cleanly along the left edge instead of the center.
  - *Horizontal padding:* The empty space on the left and right inside a container.
  - *Bounding box:* The exact on-screen position and size of an element measured in pixels.
- **Check before continue:** Check both wide desktop and narrow mobile views to confirm the hero text and buttons line up directly under the logo.

## Next piece
- Piece 3: Auth screens (`/login` and `/signup` with one-time code inputs, age 18+ check, and Terms box per PRD §3.4).
