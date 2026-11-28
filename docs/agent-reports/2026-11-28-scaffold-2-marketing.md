# Report: 2026-11-28-scaffold-2-marketing

## Task and Feature ID
- Task: Single-page conditional marketing views (Pricing, Testimonials, About, FAQ) on root URL `/` with dynamic `<head>` titles
- Feature ID: scaffold-2 (PRD §3.1 marketing shell, PRD §3.4 marketing views)
- Branch: `piece/scaffold-2-marketing`

## Plan
- Refactored individual marketing routes into single-page conditional views on root URL `/`.
- Created client wrapper `HomeClient.tsx` controlling active view state (`hero`, `pricing`, `testimonials`, `about`, `faq`).
- Synchronized browser `<head>` title dynamically via `useEffect` without changing the URL (`Home | Sabi`, `Pricing | Sabi`, `Testimonials | Sabi`, `About | Sabi`, `FAQ | Sabi`).
- Updated Header desktop navigation and mobile drawer with accessible view-switching buttons and active states.
- Added "Back to home" action and Sabi logo click handler to reset view to Hero.
- Updated end-to-end tests in `tests/e2e/home.e2e.ts` and `tests/e2e/marketing.e2e.ts` to verify view switching, URL stability at `/`, dynamic titles, and automated axe accessibility.

## Files changed
- `src/app/page.tsx`: Server component exporting root metadata and rendering `HomeClient`.
- `src/app/HomeClient.tsx`: Client view router managing `activeView`, title updates, and conditional rendering.
- `src/app/page.module.css`: Styles for marketing views, headings, descriptions, notes, and back button.
- `src/components/Header/Header.tsx`: Added view-switching buttons, active styling, and helper components under 40 lines.
- `src/components/Header/Header.module.css`: Added button resets and active underline states.
- `src/content/marketing.ts`: Added view keys, dynamic title strings, and back to home copy.
- `tests/e2e/home.e2e.ts`: Updated navigation tests for desktop and mobile buttons.
- `tests/e2e/marketing.e2e.ts`: Updated end-to-end test suite testing view transitions on `/`, URL invariance, and dynamic titles.
- `deleted`: `src/app/about/page.tsx`, `src/app/faq/page.tsx`, `src/app/pricing/page.tsx`, `src/app/testimonials/page.tsx`.

## Commands and outputs
```
$ pnpm build && pnpm typecheck && pnpm lint && pnpm format:check && pnpm check:pins && pnpm test && pnpm test:e2e && pnpm secrets:scan
$ next build
▲ Next.js 16.2.12 (Turbopack)

  Creating an optimized production build ...
✓ Compiled successfully in 5.2s
  Running TypeScript ...
  Finished TypeScript in 6.5s ...
  Collecting page data using 3 workers ...
  Generating static pages using 3 workers (0/3) ...
✓ Generating static pages using 3 workers (3/3) in 251ms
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
 ✓ tests/unit/no-text-in-code.test.ts (1 test) 44ms

 Test Files  3 passed (3)
      Tests  5 passed (5)
   Start at  13:36:06
   Duration  755ms (import 72%, transform 11%, tests 10%, worker 6%)

$ playwright test
[WebServer] $ next dev "-H" "127.0.0.1" "-p" "3000"


Running 14 tests using 2 workers

[1/14] [Mobile Chrome] › tests\e2e\home.e2e.ts:52:3 › Home page › hero section fills screen height and has heading
[2/14] [Mobile Chrome] › tests\e2e\home.e2e.ts:5:3 › Home page › header has logo, links, login and signup
[3/14] [Mobile Chrome] › tests\e2e\home.e2e.ts:70:3 › Home page › passes accessibility checks with 0 violations
[4/14] [Mobile Chrome] › tests\e2e\home.e2e.ts:76:3 › Home page › head contains dynamic title, SEO, opengraph, favicon, and llms.txt
[5/14] [Mobile Chrome] › tests\e2e\marketing.e2e.ts:16:3 › Single-page marketing views on root URL › switches views conditionally on root URL with dynamic titles
[6/14] [Mobile Chrome] › tests\e2e\marketing.e2e.ts:62:3 › Single-page marketing views on root URL › clicking logo returns to home view and restores title
[7/14] [Mobile Chrome] › tests\e2e\scaffold.e2e.ts:4:3 › scaffold setup check › home page loads with heading
[8/14] [Desktop Chrome] › tests\e2e\home.e2e.ts:5:3 › Home page › header has logo, links, login and signup
[9/14] [Desktop Chrome] › tests\e2e\home.e2e.ts:70:3 › Home page › passes accessibility checks with 0 violations
[10/14] [Desktop Chrome] › tests\e2e\home.e2e.ts:76:3 › Home page › head contains dynamic title, SEO, opengraph, favicon, and llms.txt
[11/14] [Desktop Chrome] › tests\e2e\marketing.e2e.ts:16:3 › Single-page marketing views on root URL › switches views conditionally on root URL with dynamic titles
[12/14] [Desktop Chrome] › tests\e2e\home.e2e.ts:52:3 › Home page › hero section fills screen height and has heading
[13/14] [Desktop Chrome] › tests\e2e\marketing.e2e.ts:62:3 › Single-page marketing views on root URL › clicking logo returns to home view and restores title
[14/14] [Desktop Chrome] › tests\e2e\scaffold.e2e.ts:4:3 › scaffold setup check › home page loads with heading
  14 passed (23.6s)
$ node scripts/secrets-scan.mjs
Note: gitleaks not found on PATH. Running fallback secret scan...
Secret scan passed: 0 findings.
```

## Done when lines
- [x] Pricing, Testimonials, About, and FAQ render conditionally on root URL `/`: pass (verified in `marketing.e2e.ts`)
- [x] Root URL `/` remains displayed at all times when clicking navigation views: pass (verified in `marketing.e2e.ts`)
- [x] Dynamic `<head>` title reflects current view (`<View> | Sabi`): pass (verified in `marketing.e2e.ts` across all views)
- [x] Back to home and logo return user to Hero view: pass (verified in `marketing.e2e.ts`)
- [x] Accessibility check passes with 0 violations across all views: pass (axe-core checked in `marketing.e2e.ts`)
- [x] Pure black and white tokens only, zero color literals outside `tokens.css`: pass
- [x] `pnpm verify` passes all steps: pass (exit code 0)

## Permissions requested
- None

## Open questions hit
- None

## Learn this (reading grade 8)
- **What was built:** We created single-page marketing views for Pricing, Testimonials, About, and FAQ. Clicking each link changes the view on the screen while keeping the web address on the root page. The page title in the tab bar updates right away to match the topic.
- **Everyday comparison:** Think of a notebook with tabbed dividers. When you flip to the pricing tab, you stay inside the same notebook without having to pick up another book.
- **How to see it:** Run `pnpm dev` and open `http://localhost:3000`. Click "Pricing", "Testimonials", "About", or "FAQ" in the top bar to see the view switch in place and watch the browser tab title change.
- **3 words from this piece:**
  - *Conditional:* Showing or hiding parts of a screen only when a user asks for them.
  - *Dynamic title:* A title in your browser tab that updates as you move around an app.
  - *Root URL:* The main web address for a site before any subfolder paths.
- **Check before continue:** Click each link in the navigation menu to confirm the content swaps cleanly and the URL remains at `/`.

## Next piece
- Piece 3: Auth screens (`/login` and `/signup` with one-time code inputs, age 18+ check, and Terms box per PRD §3.4).
