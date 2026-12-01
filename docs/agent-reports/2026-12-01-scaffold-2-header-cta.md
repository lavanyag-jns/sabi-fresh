# Report: 2026-12-01-scaffold-2-header-cta

## Task and Feature ID
- Task: Collapse header Login and Sign up buttons into a single "Get Started" CTA button
- Feature ID: scaffold-2 (PRD §3.4 header)
- Branch: `piece/scaffold-2-marketing`

## Plan
- Replaced `login` and `signup` copy keys in `src/content/nav.ts` with `getStarted: "Get Started"`.
- Replaced `AuthButtons` in `src/components/Header/Header.tsx` with `CtaButton` rendering a single primary link to `/signup` with `{navContent.getStarted}` in both desktop header and mobile drawer.
- Consolidated `.loginBtn` and `.signupBtn` styles into `.ctaBtn` in `src/components/Header/Header.module.css`.
- Updated `tests/e2e/home.e2e.ts` to verify the single "Get Started" CTA is visible on desktop and mobile drawer and that no `/login` link remains in the header.

## Files changed
- `src/content/nav.ts`: Replaced `login` and `signup` with `getStarted: "Get Started"`.
- `src/components/Header/Header.tsx`: Replaced `AuthButtons` with `CtaButton`.
- `src/components/Header/Header.module.css`: Replaced `.loginBtn` and `.signupBtn` with `.ctaBtn`.
- `tests/e2e/home.e2e.ts`: Updated header E2E assertions for the single "Get Started" CTA.
- `docs/agent-reports/2026-12-01-scaffold-2-header-cta-plan.md` & `docs/agent-reports/2026-12-01-scaffold-2-header-cta.md`: Plan and completion report.

## Commands and outputs
```
$ pnpm build && pnpm typecheck && pnpm lint && pnpm format:check && pnpm check:pins && pnpm test && pnpm test:e2e && pnpm secrets:scan
$ next build
▲ Next.js 16.2.12 (Turbopack)

  Creating an optimized production build ...
✓ Compiled successfully in 6.7s
  Running TypeScript ...
  Finished TypeScript in 5.1s ...
  Collecting page data using 3 workers ...
  Generating static pages using 3 workers (0/3) ...
✓ Generating static pages using 3 workers (3/3) in 568ms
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
 ✓ tests/unit/no-text-in-code.test.ts (1 test) 41ms

 Test Files  3 passed (3)
      Tests  5 passed (5)
   Duration  1.16s

$ playwright test

Running 16 tests using 2 workers
  1 skipped
  15 passed (24.4s)

$ node scripts/secrets-scan.mjs
Note: gitleaks not found on PATH. Running fallback secret scan...
Secret scan passed: 0 findings.
```

## Done when lines
- [x] Header displays a single "Get Started" button instead of separate Login and Sign up buttons on desktop and mobile drawer: pass (verified in `tests/e2e/home.e2e.ts`)
- [x] All user-facing text lives in `src/content/` and passes reading-grade and no-text-in-code tests: pass (`vitest run`)
- [x] Accessibility check passes with 0 violations: pass (`AxeBuilder`)
- [x] `pnpm verify` exits 0 and `pnpm secrets:scan` finds 0 issues: pass

## Permissions requested
- None

## Open questions hit
- None

## Learn this (reading grade 8)
- **What was built:** The two buttons in the top bar (Login and Sign up) are now combined into one button labeled "Get Started". This keeps the header cleaner on both desktop screens and the mobile menu.
- **Everyday comparison:** Instead of having two doors side by side at the entrance, visitors now see one clear main door to enter.
- **How to see it:** Open `http://localhost:3000` and look at the top-right corner of the header (or open the mobile menu on a small screen) to see the single "Get Started" button.
- **3 words from this piece:**
  - *Call to action (CTA):* A button that guides visitors to take the main next step.
  - *Collapse:* Combining two or more interface items into one simpler control.
  - *Mobile drawer:* The slide-open menu shown on smaller phone screens.
- **Check before continue:** Confirm only "Get Started" appears on the right side of the header on desktop and inside the mobile menu.

## Next piece
- Piece 3: Auth screens (`/login` and `/signup` with one-time code inputs, age 18+ check, and Terms box per PRD §3.4).
