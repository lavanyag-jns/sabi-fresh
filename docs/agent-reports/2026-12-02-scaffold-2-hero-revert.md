# Report: 2026-12-02-scaffold-2-hero-revert

## Task and Feature ID
- Task: Revert hero section back to centered layout and single-string description
- Feature ID: scaffold-2 (PRD §3.4 home hero)
- Branch: `piece/scaffold-2-marketing`

## Plan
- Restored centered layout for `.hero`, `.heroContent`, and `.ctaGroup` in `src/app/page.module.css` (keeping `--letter-spacing-heading` on `.headline`).
- Restored single-string `subheadline` in `src/content/home.ts` and single-line rendering in `src/app/HomeClient.tsx`.
- Removed the left-alignment and `<br />` assertions from `tests/e2e/home.e2e.ts`.

## Files changed
- `src/app/page.module.css`: Restored centered `.hero`, `.heroContent`, and `.ctaGroup`.
- `src/content/home.ts`: Restored single-string `subheadline`.
- `src/app/HomeClient.tsx`: Rendered `homeContent.subheadline` directly without `<br />`.
- `tests/e2e/home.e2e.ts`: Updated hero E2E test to match restored centered layout.
- `docs/agent-reports/2026-12-02-scaffold-2-hero-revert-plan.md` & `docs/agent-reports/2026-12-02-scaffold-2-hero-revert.md`: Plan and completion report.

## Commands and outputs
```
$ pnpm build && pnpm typecheck && pnpm lint && pnpm format:check && pnpm check:pins && pnpm test && pnpm test:e2e && pnpm secrets:scan
$ next build
▲ Next.js 16.2.12 (Turbopack)

  Creating an optimized production build ...
✓ Compiled successfully in 6.7s
  Running TypeScript ...
  Finished TypeScript in 5.7s ...
  Collecting page data using 3 workers ...
  Generating static pages using 3 workers (0/3) ...
✓ Generating static pages using 3 workers (3/3) in 269ms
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
 ✓ tests/unit/copy-grade.test.ts (1 test) 5ms
 ✓ tests/unit/no-text-in-code.test.ts (1 test) 39ms

 Test Files  3 passed (3)
      Tests  5 passed (5)
   Duration  797ms

$ playwright test

Running 18 tests using 2 workers
  1 skipped
  17 passed (23.8s)

$ node scripts/secrets-scan.mjs
Note: gitleaks not found on PATH. Running fallback secret scan...
Secret scan passed: 0 findings.
```

## Done when lines
- [x] Hero section restored to centered layout and single-string description: pass (`src/app/page.module.css`, `src/content/home.ts`, `src/app/HomeClient.tsx`)
- [x] Google Sans typography, responsive letter-spacing, and header changes preserved: pass (`tests/e2e/home.e2e.ts`)
- [x] Accessibility check passes with 0 violations: pass (`AxeBuilder`)
- [x] `pnpm verify` exits 0 and `pnpm secrets:scan` finds 0 issues: pass

## Permissions requested
- None

## Open questions hit
- None

## Learn this (reading grade 8)
- **What was built:** The hero section is back to its original centered look, with the headline, description, and buttons centered on the screen. The Google Sans font, letter spacing, and header updates all stay in place.
- **Everyday comparison:** It is like undoing a layout experiment on a poster while keeping the new typeface you chose.
- **How to see it:** Open `http://localhost:3000` to see the centered hero section with Google Sans typography.
- **3 words from this piece:**
  - *Revert:* Changing a section back to how it looked before.
  - *Centered layout:* Placing text and buttons symmetrically in the middle of the page.
  - *Preserve:* Keeping other recent improvements intact while undoing one part.
- **Check before continue:** Confirm the hero headline, description, and buttons are centered cleanly on desktop and mobile.

## Next piece
- Piece 3: Auth screens (`/login` and `/signup` with one-time code inputs, age 18+ check, and Terms box per PRD §3.4).
