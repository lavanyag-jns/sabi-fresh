# Report: 2026-12-01-scaffold-2-typography

## Task and Feature ID
- Task: Apply Google Sans font family across the entire app with compact, dynamically responsive letter-spacing below `-0.35px`
- Feature ID: scaffold-2 (PRD §3.4 typography, PRD §4.1 responsiveness & accessibility)
- Branch: `piece/scaffold-2-marketing`

## Plan
- Loaded `Google_Sans` (variable font, `latin` subset, `display: "swap"`) via `next/font/google` in `src/app/layout.tsx` and attached `googleSans.variable` (`--font-google-sans`) to `<html>`.
- Updated `--font-family` in `src/styles/tokens.css` to lead with `var(--font-google-sans), "Google Sans"`.
- Added dynamically responsive compact letter-spacing tokens strictly below `-0.35px` in `src/styles/tokens.css`:
  - `--letter-spacing-base: clamp(-0.75px, calc(-0.36px - 0.025vw), -0.4px)` (`-0.45px` at `360px` mobile to `-0.75px` at `1920px` desktop)
  - `--letter-spacing-heading: clamp(-1.4px, calc(-0.45px - 0.05vw), -0.5px)` (`-0.63px` at `360px` mobile to `-1.4px` at `1920px` desktop)
- Applied `letter-spacing: var(--letter-spacing-base)` to `html, body` and inherited `font-family` and `letter-spacing` on `button, input, textarea, select` in `src/app/globals.css`.
- Applied `letter-spacing: var(--letter-spacing-heading)` to `.headline` and `.marketingHeading` in `src/app/page.module.css`.
- Added Playwright E2E test in `tests/e2e/home.e2e.ts` verifying Google Sans font family and computed letter-spacing `< -0.35px` on both mobile and desktop viewports.

## Files changed
- `src/app/layout.tsx`: Loaded `Google_Sans` via `next/font/google` and attached `--font-google-sans` class on `<html>`.
- `src/styles/tokens.css`: Updated `--font-family` and added `--letter-spacing-base` and `--letter-spacing-heading`.
- `src/app/globals.css`: Applied `--letter-spacing-base` globally and inherited font-family and letter-spacing on form/button elements.
- `src/app/page.module.css`: Applied `--letter-spacing-heading` to `.headline` and `.marketingHeading`.
- `tests/e2e/home.e2e.ts`: Added E2E test verifying Google Sans font family and responsive letter-spacing `< -0.35px`.
- `docs/agent-reports/2026-12-01-scaffold-2-typography-plan.md` & `docs/agent-reports/2026-12-01-scaffold-2-typography.md`: Plan and completion report.

## Commands and outputs
```
$ pnpm build && pnpm typecheck && pnpm lint && pnpm format:check && pnpm check:pins && pnpm test && pnpm test:e2e && pnpm secrets:scan
$ next build
▲ Next.js 16.2.12 (Turbopack)

  Creating an optimized production build ...
✓ Compiled successfully in 6.2s
  Running TypeScript ...
  Finished TypeScript in 7.9s ...
  Collecting page data using 3 workers ...
  Generating static pages using 3 workers (0/3) ...
✓ Generating static pages using 3 workers (3/3) in 259ms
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

 ✓ tests/unit/copy-grade.test.ts (1 test) 7ms
 ✓ tests/unit/budgets-match-prd.test.ts (3 tests) 8ms
 ✓ tests/unit/no-text-in-code.test.ts (1 test) 38ms

 Test Files  3 passed (3)
      Tests  5 passed (5)
   Duration  1.13s

$ playwright test

Running 18 tests using 2 workers
  1 skipped
  17 passed (30.0s)

$ node scripts/secrets-scan.mjs
Note: gitleaks not found on PATH. Running fallback secret scan...
Secret scan passed: 0 findings.
```

## Done when lines
- [x] Whole app uses Google Sans via `next/font/google`: pass (verified in `tests/e2e/home.e2e.ts`)
- [x] Letter spacing is compact, dynamically responsive via `clamp(...)`, and strictly below `-0.35px` on mobile and desktop: pass (verified in `tests/e2e/home.e2e.ts`)
- [x] Accessibility check passes with 0 violations: pass (`AxeBuilder`)
- [x] `pnpm verify` exits 0 and `pnpm secrets:scan` finds 0 issues: pass

## Permissions requested
- None

## Open questions hit
- None

## Learn this (reading grade 8)
- **What was built:** The whole app now uses the Google Sans typeface, loaded cleanly by Next.js. All text uses tight, compact letter spacing below `-0.35px` that scales smoothly with the width of the screen, with headlines tracked slightly tighter than body text.
- **Everyday comparison:** Think of setting a newspaper's headline and body type with a neat, tight kerning rule that adjusts slightly depending on whether you read on a pocket booklet or a broadsheet page.
- **How to see it:** Open `http://localhost:3000` and resize the browser window — the Google Sans typography stays sharp while letter spacing subtly tightens on wider screens and stays compact on mobile.
- **3 words from this piece:**
  - *Variable font:* One compact font file that smoothly covers multiple weights from regular to bold.
  - *Letter spacing:* The horizontal space between each character in a word.
  - *Clamp:* A CSS rule that scales a value smoothly between a minimum and maximum limit.
- **Check before continue:** Inspect the homepage text on desktop and mobile to confirm Google Sans renders cleanly and the compact spacing looks crisp.

## Next piece
- Piece 3: Auth screens (`/login` and `/signup` with one-time code inputs, age 18+ check, and Terms box per PRD §3.4).
