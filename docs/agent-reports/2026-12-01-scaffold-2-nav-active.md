# Report: 2026-12-01-scaffold-2-nav-active

## Task and Feature ID
- Task: Style active header navigation link with black background, white text, and no underline
- Feature ID: scaffold-2 (PRD §3.4 header navigation, PRD §4.1 accessibility)
- Branch: `piece/scaffold-2-marketing`

## Plan
- Added `--color-nav-active-bg` (`var(--color-black)`) and `--color-nav-active-text` (`var(--color-white)`) tokens in `src/styles/tokens.css`.
- Updated `.navBtnActive` in `src/components/Header/Header.module.css` to apply black background, white text, and `text-decoration: none` (removing the underline effect).
- Updated `tests/e2e/marketing.e2e.ts` to move the pointer away after clicking each nav link and verify `aria-current="page"`, `background-color: rgb(0, 0, 0)`, `color: rgb(255, 255, 255)`, and `text-decoration-line: none`.

## Files changed
- `src/styles/tokens.css`: Added `--color-nav-active-bg` and `--color-nav-active-text`.
- `src/components/Header/Header.module.css`: Updated `.navBtnActive` to black background, white text, and `text-decoration: none`.
- `tests/e2e/marketing.e2e.ts`: Added assertions for active nav link colors, no underline, and `aria-current="page"` while unhovered.
- `docs/agent-reports/2026-12-01-scaffold-2-nav-active-plan.md` & `docs/agent-reports/2026-12-01-scaffold-2-nav-active.md`: Plan and completion report.

## Commands and outputs
```
$ pnpm build && pnpm typecheck && pnpm lint && pnpm format:check && pnpm check:pins && pnpm test && pnpm test:e2e && pnpm secrets:scan
$ next build
▲ Next.js 16.2.12 (Turbopack)

  Creating an optimized production build ...
✓ Compiled successfully in 6.0s
  Running TypeScript ...
  Finished TypeScript in 5.2s ...
  Collecting page data using 3 workers ...
  Generating static pages using 3 workers (0/3) ...
✓ Generating static pages using 3 workers (3/3) in 237ms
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
 ✓ tests/unit/no-text-in-code.test.ts (1 test) 42ms

 Test Files  3 passed (3)
      Tests  5 passed (5)
   Duration  816ms

$ playwright test

Running 16 tests using 2 workers
  1 skipped
  15 passed (21.7s)

$ node scripts/secrets-scan.mjs
Note: gitleaks not found on PATH. Running fallback secret scan...
Secret scan passed: 0 findings.
```

## Done when lines
- [x] Active nav link has black background (`rgb(0, 0, 0)`) and white text (`rgb(255, 255, 255)`): pass (verified in `tests/e2e/marketing.e2e.ts`)
- [x] Underline effect removed on active nav link (`text-decoration-line: none`): pass (verified in `tests/e2e/marketing.e2e.ts`)
- [x] Accessibility check passes with 0 violations: pass (`AxeBuilder`)
- [x] `pnpm verify` exits 0 and `pnpm secrets:scan` finds 0 issues: pass

## Permissions requested
- None

## Open questions hit
- None

## Learn this (reading grade 8)
- **What was built:** When you select a navigation link in the header, it now stays highlighted with a solid black background and white text instead of an underline. This matches the hover look and keeps the active section clear even after you move your mouse away.
- **Everyday comparison:** It is like pressing a tab button that stays lit up in solid black so you always know which page you are viewing.
- **How to see it:** Open `http://localhost:3000` and click "Pricing", "Testimonials", "About", or "FAQ". Move your mouse away and confirm the active link stays white text on black with no underline.
- **3 words from this piece:**
  - *Active state:* The visual style showing which link or view is currently selected.
  - *Text decoration:* A CSS rule that controls lines on text, such as underlines.
  - *Semantic token:* A named style variable tied to its role, like an active nav link color.
- **Check before continue:** Click each nav link and move the cursor away to verify it stays solid black with white text and no underline.

## Next piece
- Piece 3: Auth screens (`/login` and `/signup` with one-time code inputs, age 18+ check, and Terms box per PRD §3.4).
