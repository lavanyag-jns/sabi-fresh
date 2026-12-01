# Report: 2026-12-01-scaffold-2-header-border

## Task and Feature ID
- Task: Remove header bottom border and increase header vertical padding by 10px
- Feature ID: scaffold-2 (PRD §3.4 header)
- Branch: `piece/scaffold-2-marketing`

## Plan
- Removed `border-bottom` from `.header` in `src/components/Header/Header.module.css`.
- Added `--space-header-y: 10px` and updated `--size-header-height` to `84px` in `src/styles/tokens.css` so mobile drawer and page content stay aligned with the taller header.
- Applied `padding: var(--space-header-y) var(--space-4)` (mobile) and `padding: var(--space-header-y) var(--space-8)` (desktop) to `.header`.
- Added Playwright E2E assertions in `tests/e2e/home.e2e.ts` checking `border-bottom-style: none`, `padding-top: 10px`, and `padding-bottom: 10px`.

## Files changed
- `src/styles/tokens.css`: Added `--space-header-y: 10px` and updated `--size-header-height: 84px`.
- `src/components/Header/Header.module.css`: Removed `.header` `border-bottom` and applied `var(--space-header-y)` vertical padding on mobile and desktop.
- `tests/e2e/home.e2e.ts`: Added assertions for no bottom border and `10px` top/bottom header padding.
- `docs/agent-reports/2026-12-01-scaffold-2-header-border-plan.md` & `docs/agent-reports/2026-12-01-scaffold-2-header-border.md`: Plan and completion report.

## Commands and outputs
```
$ pnpm build && pnpm typecheck && pnpm lint && pnpm format:check && pnpm check:pins && pnpm test && pnpm test:e2e && pnpm secrets:scan
$ next build
▲ Next.js 16.2.12 (Turbopack)

  Creating an optimized production build ...
✓ Compiled successfully in 6.2s
  Running TypeScript ...
  Finished TypeScript in 6.4s ...
  Collecting page data using 3 workers ...
  Generating static pages using 3 workers (0/3) ...
✓ Generating static pages using 3 workers (3/3) in 309ms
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
 ✓ tests/unit/no-text-in-code.test.ts (1 test) 30ms

 Test Files  3 passed (3)
      Tests  5 passed (5)
   Duration  763ms

$ playwright test

Running 16 tests using 2 workers
  1 skipped
  15 passed (22.9s)

$ node scripts/secrets-scan.mjs
Note: gitleaks not found on PATH. Running fallback secret scan...
Secret scan passed: 0 findings.
```

## Done when lines
- [x] Header has no bottom border (`border-bottom-style: none`): pass (verified in `tests/e2e/home.e2e.ts`)
- [x] Header vertical padding increased by `10px` (`padding-top: 10px`, `padding-bottom: 10px`): pass (verified in `tests/e2e/home.e2e.ts`)
- [x] Accessibility check passes with 0 violations: pass (`AxeBuilder`)
- [x] `pnpm verify` exits 0 and `pnpm secrets:scan` finds 0 issues: pass

## Permissions requested
- None

## Open questions hit
- None

## Learn this (reading grade 8)
- **What was built:** We removed the bottom line under the header and added 10 pixels of extra space above and below its contents. We also updated the header height token so the mobile menu and page content still line up cleanly underneath.
- **Everyday comparison:** It is like removing a ruled line under a page title and giving the title a little more breathing room at the top of the sheet.
- **How to see it:** Open `http://localhost:3000` and look at the top navigation bar — there is no dividing line below it, and the bar has extra vertical breathing room.
- **3 words from this piece:**
  - *Vertical padding:* The empty space inside the top and bottom edges of a box.
  - *Border bottom:* A line drawn along the bottom edge of an element.
  - *Layout token:* A shared size value that keeps nearby parts lined up together.
- **Check before continue:** Check the header on both desktop and mobile sizes to confirm the bottom line is gone and the mobile drawer opens cleanly right below the header.

## Next piece
- Piece 3: Auth screens (`/login` and `/signup` with one-time code inputs, age 18+ check, and Terms box per PRD §3.4).
