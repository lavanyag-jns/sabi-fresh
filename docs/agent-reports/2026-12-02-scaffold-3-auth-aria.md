# Report: 2026-12-02-scaffold-3-auth-aria

## Task and Feature ID
- Task: Fix all 3 ARIA issues in `AuthForm` (complete WAI-ARIA Tabs pattern, persistent `role="status"` live region, and named `<form>` landmark)
- Feature ID: scaffold-3 / F-01 shell (PRD §4.1 accessibility)
- Branch: `piece/scaffold-3-auth`

## Plan
- Extracted `src/components/AuthForm/ModeTabs.tsx` implementing full WAI-ARIA Tabs: `id="auth-tab-*"`, `aria-controls="auth-tabpanel"`, roving `tabIndex` (`0` / `-1`), and `ArrowLeft`/`ArrowRight`/`Home`/`End` keyboard navigation.
- Wrapped the auth panel content in `<div id="auth-tabpanel" role="tabpanel" aria-labelledby={...}>` in `src/components/AuthForm/AuthForm.tsx`.
- Made the `role="status"` (`aria-live="polite" aria-atomic="true"`) live region persistently mounted in the DOM so screen readers reliably announce status updates.
- Linked `<form aria-labelledby="auth-heading">` to `<h1 id="auth-heading">` so the form is exposed as a named landmark.
- Added Playwright E2E assertions in `tests/e2e/auth.e2e.ts` testing arrow-key tab switching, roving `tabindex`, `tabpanel` linkage, persistent `role="status"`, named `form` landmark, and axe accessibility.

## Files changed
- `src/components/AuthForm/ModeTabs.tsx`: Full WAI-ARIA `tablist`/`tab` implementation with keyboard navigation and roving `tabIndex`.
- `src/components/AuthForm/AuthForm.tsx`: Added `role="tabpanel"`, persistent `role="status"` live region, and `aria-labelledby="auth-heading"` on `<form>`.
- `src/components/AuthForm/AuthForm.module.css`: Added `.panel` flex column layout.
- `tests/e2e/auth.e2e.ts`: Added ARIA and keyboard navigation assertions.
- `docs/agent-reports/2026-12-02-scaffold-3-auth-aria-plan.md` & `docs/agent-reports/2026-12-02-scaffold-3-auth-aria.md`: Plan and completion report.

## Commands and outputs
```
$ pnpm build && pnpm typecheck && pnpm lint && pnpm format:check && pnpm check:pins && pnpm test && pnpm test:e2e && pnpm secrets:scan
✓ Compiled successfully in 7.6s
Finished TypeScript in 10.5s
$ tsc6 --noEmit
$ eslint .
$ prettier --check . — All matched files use Prettier code style!
$ node scripts/check-pins.mjs — All dependencies in package.json are pinned to exact versions.
$ vitest run — Test Files 3 passed (3), Tests 5 passed (5)
$ playwright test — 23 passed, 1 skipped (43.0s)
$ node scripts/secrets-scan.mjs — Secret scan passed: 0 findings.
```

## Done when lines
- [x] Full WAI-ARIA `tablist` / `tab` / `tabpanel` with roving `tabIndex` and arrow-key navigation: pass (verified in `tests/e2e/auth.e2e.ts`)
- [x] Persistent `role="status"` (`aria-live="polite"`) live region mounted before status messages appear: pass (verified in `tests/e2e/auth.e2e.ts`)
- [x] `<form>` linked to `<h1 id="auth-heading">` via `aria-labelledby`: pass (verified in `tests/e2e/auth.e2e.ts`)
- [x] Accessibility check passes with 0 violations on both Sign up and Log in tabs: pass (`AxeBuilder`)
- [x] `pnpm verify` exits 0 and `pnpm secrets:scan` finds 0 issues: pass

## Permissions requested
- None

## Open questions hit
- None

## Learn this (reading grade 8)
- **What was built:** We upgraded the auth form's screen-reader and keyboard support to follow WAI-ARIA standards. Users can now switch between Sign up and Log in using the Left and Right arrow keys, status messages are announced reliably by screen readers, and the form has a clear landmark name.
- **Everyday comparison:** It is like adding braille labels and tactile arrows to a control panel so anyone using a keyboard or screen reader can navigate effortlessly.
- **How to see it:** Open `http://localhost:3000/auth`, press `Tab` to focus the "Sign up" tab, then press the Right Arrow key to switch straight to "Log in".
- **3 words from this piece:**
  - *Roving tabindex:* Keeping only the active tab in the Tab order while arrow keys move between tabs.
  - *Live region:* A container that tells screen readers when new status text appears.
  - *Landmark:* A named section of a page (like a form or header) that screen-reader users can jump to directly.
- **Check before continue:** Focus the "Sign up" tab on `/auth` and press Right Arrow and Left Arrow to confirm focus and form mode switch together.

## Next piece
- Piece 4: Dashboard shell (`/dashboard`) with sidebar, empty chat area, non-functional chat input, and `/not-built-yet` shared stub.
