# Report: 2026-11-28-scaffold-2-marketing

## Task and Feature ID
- Task: P2 Marketing pages - Pricing, Testimonials, About, and FAQ with dynamic titles in head and shared header.
- Feature ID: scaffold (one-off approved scaffold)
- Branch: `piece/scaffold-2-marketing`

## Plan
1. Create marketing pages `/pricing`, `/testimonials`, `/about`, and `/faq` with shared `<Header />`.
2. Configure dynamic `<title>` in the `<head>` for every page:
   - `/` -> `Home | Sabi`
   - `/pricing` -> `Pricing | Sabi`
   - `/testimonials` -> `Testimonials | Sabi`
   - `/about` -> `About | Sabi`
   - `/faq` -> `FAQ | Sabi`
3. Store all page content in `src/content/marketing.ts` with `[placeholder]` markers and Flesch-Kincaid reading grade <= 8.
4. Style marketing pages in `src/app/marketing.module.css` using pure black-and-white design tokens.
5. Create `tests/e2e/marketing.e2e.ts` verifying dynamic titles, `<h1>` headings, navigation links, and axe accessibility on every route.
6. Run `pnpm verify` and confirm all checks pass.

## Files changed
- `src/app/pricing/page.tsx`: Pricing marketing page with dynamic title
- `src/app/testimonials/page.tsx`: Testimonials marketing page with dynamic title
- `src/app/about/page.tsx`: About marketing page with dynamic title
- `src/app/faq/page.tsx`: FAQ marketing page with dynamic title
- `src/content/marketing.ts`: User-facing text strings marked `[placeholder]`
- `src/app/marketing.module.css`: Shared marketing page styles using design tokens
- `tests/e2e/marketing.e2e.ts`: Playwright tests for marketing pages, dynamic titles, and accessibility
- `tests/unit/copy-grade.test.ts`: Updated to score all marketing copy against grade <= 8
- `tests/e2e/home.e2e.ts`: Updated header assertions and dynamic title check
- `playwright.config.ts`: Set `reuseExistingServer: false` to ensure test isolation

## Commands and outputs
```
$ pnpm verify
$ next build
▲ Next.js 16.2.12 (Turbopack)
  Creating an optimized production build ...
✓ Compiled successfully in 11.8s
  Running TypeScript ...
  Finished TypeScript in 10.8s ...
  Collecting page data using 3 workers ...
  Generating static pages using 3 workers (0/7) ...
✓ Generating static pages using 3 workers (7/7) in 495ms
  Finalizing page optimization ...

Route (app)
┌ ○ /
├ ○ /_not-found
├ ○ /about
├ ○ /faq
├ ○ /pricing
└ ○ /testimonials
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
 ✓ tests/unit/no-text-in-code.test.ts (1 test) 90ms
 Test Files  3 passed (3)
      Tests  5 passed (5)
   Duration  1.04s

$ playwright test
Running 34 tests using 2 workers
  34 passed (53.7s)

$ node scripts/secrets-scan.mjs
Note: gitleaks not found on PATH. Running fallback secret scan...
Secret scan passed: 0 findings.
```

## Done when lines
- [x] Dynamic `<title>` in `<head>` for every visited page: PASS (verified in Playwright on `/`, `/pricing`, `/testimonials`, `/about`, `/faq`)
- [x] Every marketing page has shared header, logo, and 4 links: PASS (`tests/e2e/marketing.e2e.ts`)
- [x] Each marketing page has one `<h1>` heading: PASS (`tests/e2e/marketing.e2e.ts`)
- [x] Every screen passes axe accessibility check at 360px and 1920px: PASS (0 violations across all routes)
- [x] No color values in `src/` outside `tokens.css`: PASS (0 findings)
- [x] Reading grade <= 8 on all content strings: PASS (`tests/unit/copy-grade.test.ts`)
- [x] No hardcoded text in code: PASS (`tests/unit/no-text-in-code.test.ts`)
- [x] `pnpm verify` exits 0: PASS (all 8 validation stages pass with 0 errors)

## Permissions requested
- None.

## Open questions hit
- None.

## Learn this (reading grade 8)
- **What was built:** We created the four marketing pages for Pricing, Testimonials, About, and FAQ. Each page gets its own dynamic title in the browser tab and includes the shared navigation header. All page text uses clearly labeled placeholder text so real content can be added later.
- **Everyday comparison:** Dynamic page titles are like signs above shop doors in a mall. As you walk into each shop, the sign changes to tell you exactly where you are, while the mall entrance sign stays the same.
- **How to see it:** Run `pnpm dev` in PowerShell and visit `http://localhost:3000`. Click on "Pricing", "Testimonials", "About", or "FAQ" in the header and watch the browser tab title change to match each page.
- **3 words from this piece:**
  - *Dynamic title:* A web page title in the browser tab that updates automatically based on which page you are viewing.
  - *Route:* The web address or path (like `/pricing`) that points to a specific screen in the app.
  - *Template:* A reusable pattern (like `%s | Sabi`) that formats text consistently across the whole site.
- **Check before continue:** Click through all 4 navigation links in your browser to confirm that each page opens with its matching heading and tab title.

## Next piece
- **P3 Auth pages:** Build `/login` and `/signup` pages with phone/email and one-time code fields, plus the age and terms check boxes.
