# Report: 2026-12-02-scaffold-2-hero-desc-wrap

## Task and Feature ID
- Task: Wrap the hero description text starting at "You can"
- Feature ID: scaffold-2 (PRD §3.4 home hero)
- Branch: `piece/scaffold-2-marketing`

## Plan
- Split the hero description in `src/content/home.ts` into `subheadline` (`"Sabi helps students in Nigeria get answers."`) and `subheadlineSecondLine` (`"You can check every source."`).
- Rendered both lines inside the hero `<p>` in `src/app/HomeClient.tsx` separated by `<br />` so the text wraps cleanly at `"You can"`.
- Added Playwright E2E assertions in `tests/e2e/home.e2e.ts` checking for the `<br />` break and both lines of copy.

## Files changed
- `src/content/home.ts`: Split hero description into `subheadline` and `subheadlineSecondLine`.
- `src/app/HomeClient.tsx`: Rendered `<br />` between `subheadline` and `subheadlineSecondLine`.
- `tests/e2e/home.e2e.ts`: Added assertions for the line break and both hero description lines.
- `docs/agent-reports/2026-12-02-scaffold-2-hero-desc-wrap-plan.md` & `docs/agent-reports/2026-12-02-scaffold-2-hero-desc-wrap.md`: Plan and completion report.

## Commands and outputs
```
$ pnpm build && pnpm typecheck && pnpm lint && pnpm format:check && pnpm check:pins && pnpm test && pnpm test:e2e && pnpm secrets:scan
$ next build
▲ Next.js 16.2.12 (Turbopack)

  Creating an optimized production build ...
✓ Compiled successfully in 8.8s
  Running TypeScript ...
  Finished TypeScript in 11.5s ...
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

 ✓ tests/unit/budgets-match-prd.test.ts (3 tests) 7ms
 ✓ tests/unit/copy-grade.test.ts (1 test) 6ms
 ✓ tests/unit/no-text-in-code.test.ts (1 test) 36ms

 Test Files  3 passed (3)
      Tests  5 passed (5)
   Duration  754ms

$ playwright test

Running 18 tests using 2 workers
  1 skipped
  17 passed (33.0s)

$ node scripts/secrets-scan.mjs
Note: gitleaks not found on PATH. Running fallback secret scan...
Secret scan passed: 0 findings.
```

## Done when lines
- [x] Hero description wraps onto a new line starting at `"You can check every source."`: pass (verified in `tests/e2e/home.e2e.ts`)
- [x] All strings stay in `src/content/` and pass `copy-grade` and `no-text-in-code`: pass (`vitest run`)
- [x] Accessibility check passes with 0 violations: pass (`AxeBuilder`)
- [x] `pnpm verify` exits 0 and `pnpm secrets:scan` finds 0 issues: pass

## Permissions requested
- None

## Open questions hit
- None

## Learn this (reading grade 8)
- **What was built:** The hero description now breaks cleanly onto a second line right at "You can check every source." Both lines remain stored in our content file so they stay easy to edit and pass reading checks.
- **Everyday comparison:** It is like pressing Enter after the first sentence of a short note so the second sentence starts neatly on its own line.
- **How to see it:** Open `http://localhost:3000` and look under the hero headline to see the description arranged in two crisp lines.
- **3 words from this piece:**
  - *Line break:* A tag (`<br />`) that moves the next words onto a new line inside the same paragraph.
  - *Content file:* A dedicated file holding user-facing text separate from layout code.
  - *Subheadline:* The short supporting sentence displayed directly below the main heading.
- **Check before continue:** Check that "You can check every source." starts on a fresh line below "Sabi helps students in Nigeria get answers."

## Next piece
- Piece 3: Auth screens (`/login` and `/signup` with one-time code inputs, age 18+ check, and Terms box per PRD §3.4).
