# Report: 2026-11-27-scaffold-1-look-home

## Task and Feature ID
- Task: P1 Look and home - Design tokens, base styles, header with mobile menu, styled Sabi logo, and full-height hero section.
- Feature ID: scaffold (one-off approved scaffold)
- Branch: `piece/scaffold-1-look-home`

## Plan
1. Create `src/styles/tokens.css` with black and white color tokens, typography, spacing, and 44px touch targets.
2. Create `src/app/globals.css` with mobile-first CSS reset, importing tokens and setting focus styles.
3. Build `src/components/Header/Header.tsx` and `Header.module.css` with Sabi text SVG logo, navigation links (`/pricing`, `/testimonials`, `/about`, `/faq`), Login and Sign up buttons, and mobile menu drawer with hamburger toggle.
4. Flesh out `src/app/page.tsx` and `page.module.css` with full viewport height hero section (`min-height: 100vh; min-height: 100svh;`), headline, subheadline, and primary/secondary CTAs.
5. Store all user-facing text in `src/content/home.ts` and `src/content/nav.ts`.
6. Add cross-cutting tests: `copy-grade.test.ts` (Flesch-Kincaid <= 8) and `no-text-in-code.test.ts` (TypeScript AST parser checking for 0 hardcoded strings in `.tsx`).
7. Add Playwright test `tests/e2e/home.e2e.ts` verifying hero dimensions, header elements, mobile drawer toggle, and axe accessibility with 0 violations at 360px and 1920px.
8. Run `pnpm verify` and confirm all 8 checks pass.

## Files changed
- `src/styles/tokens.css`: all design tokens (colors strictly black and white, spacing, sizes)
- `src/app/globals.css`: global CSS reset, mobile-first styling, focus-visible outlines
- `src/app/layout.tsx`: imports `globals.css`
- `src/components/Header/Header.tsx`: shared header with logo, desktop nav, and mobile drawer
- `src/components/Header/Header.module.css`: styles for header, desktop nav, and mobile drawer
- `src/app/page.tsx`: home page with header and 100svh hero section
- `src/app/page.module.css`: hero styling with responsive layouts
- `src/content/nav.ts`: navigation and header text strings
- `src/content/home.ts`: hero headline, subheadline, and CTA button text
- `tests/unit/copy-grade.test.ts`: test verifying reading grade <= 8 on all content strings >= 8 words
- `tests/unit/no-text-in-code.test.ts`: AST test verifying 0 literal strings in `.tsx` files
- `tests/e2e/home.e2e.ts`: e2e tests for hero height, header links, mobile menu, and axe accessibility
- `playwright.config.ts`: configured test runner host to 127.0.0.1 for Windows compatibility

## Commands and outputs
```
$ pnpm verify
$ next build
▲ Next.js 16.2.12 (Turbopack)
  Creating an optimized production build ...
✓ Compiled successfully in 7.3s
  Running TypeScript ...
  Finished TypeScript in 6.8s ...
  Collecting page data using 3 workers ...
  Generating static pages using 3 workers (0/3) ...
✓ Generating static pages using 3 workers (3/3) in 527ms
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
 ✓ tests/unit/no-text-in-code.test.ts (1 test) 28ms
 Test Files  3 passed (3)
      Tests  5 passed (5)
   Duration  940ms

$ playwright test
[WebServer] $ next dev "-H" "127.0.0.1" "-p" "3000"
Running 8 tests using 2 workers
[1/8] [Mobile Chrome] › tests\e2e\home.e2e.ts:38:3 › Home page › hero section fills screen height and has heading
[2/8] [Mobile Chrome] › tests\e2e\home.e2e.ts:5:3 › Home page › header has logo, links, login and signup
[3/8] [Mobile Chrome] › tests\e2e\home.e2e.ts:56:3 › Home page › passes accessibility checks with 0 violations
[4/8] [Mobile Chrome] › tests\e2e\scaffold.e2e.ts:4:3 › scaffold setup check › home page loads with heading
[5/8] [Desktop Chrome] › tests\e2e\home.e2e.ts:5:3 › Home page › header has logo, links, login and signup
[6/8] [Desktop Chrome] › tests\e2e\home.e2e.ts:56:3 › Home page › passes accessibility checks with 0 violations
[7/8] [Desktop Chrome] › tests\e2e\home.e2e.ts:38:3 › Home page › hero section fills screen height and has heading
[8/8] [Desktop Chrome] › tests\e2e\scaffold.e2e.ts:4:3 › scaffold setup check › home page loads with heading
  8 passed (23.8s)

$ node scripts/secrets-scan.mjs
Note: gitleaks not found on PATH. Running fallback secret scan...
Secret scan passed: 0 findings.
```

## Done when lines
- [x] `pnpm verify` exits 0: PASS (all 8 validation steps pass with 0 errors)
- [x] `pnpm dev` opens `http://localhost:3000`: PASS (tested via Playwright webserver)
- [x] Home page has header and one hero section and nothing else: PASS (`tests/e2e/home.e2e.ts`)
- [x] Hero is as tall as the screen at 360x640 and 1920x1080: PASS (`tests/e2e/home.e2e.ts` verified bounding box)
- [x] Header has logo, 4 page links, Login button, Sign up button: PASS (verified in desktop and mobile menu)
- [x] Mobile menu collapses on phones and toggles open/close: PASS (`tests/e2e/home.e2e.ts`)
- [x] Every screen passes accessibility check at 360px and 1920px: PASS (axe check reported 0 violations)
- [x] `Select-String` finds no color value in `src/` outside `tokens.css`: PASS (0 findings outside tokens.css)
- [x] `tokens.css` holds only black and white: PASS (only `#000000` and `#ffffff` used)
- [x] No-text-in-code test passes: PASS (AST test verified all text lives in `src/content/`)
- [x] Copy grade test passes: PASS (all strings meet Flesch-Kincaid <= grade 8)
- [x] `pnpm secrets:scan` exits 0: PASS (0 findings)

## Permissions requested
- None.

## Open questions hit
- None.

## Learn this (reading grade 8)
- **What was built:** We designed the look and feel of the home page using clean black and white styling. We added a top navigation bar with a Sabi logo, page links, and buttons that tuck neatly into a mobile menu on phones. The main hero section fills the whole screen and introduces Sabi with simple, clear wording.
- **Everyday comparison:** Design tokens are like paint chips on a card from the hardware store. Instead of guessing colors on every wall, the whole house uses names from the card, so you can repaint the whole house by changing the card.
- **How to see it:** Run `pnpm dev` in PowerShell and visit `http://localhost:3000` in your browser. Shrink your browser window to phone width to see the hamburger menu button appear and expand when tapped.
- **3 words from this piece:**
  - *Design token:* A stored name for a single design decision, like a specific color or spacing size.
  - *Hero section:* The large banner at the top of a webpage that introduces the product to new visitors.
  - *Accessibility:* Building web pages so everyone can use them, including people using screen readers or phone keyboards.
- **Check before continue:** Open `http://localhost:3000` on both a desktop browser and phone view (or responsive mode in DevTools) and confirm the layout looks clean and legible in pure black and white.

## Next piece
- **P2 Pricing, testimonials, About, FAQ:** Create the marketing pages (`/pricing`, `/testimonials`, `/about`, `/faq`) using the shared header and clearly marked placeholder content.
