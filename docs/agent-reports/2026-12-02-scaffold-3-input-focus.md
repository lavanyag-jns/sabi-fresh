# Report: 2026-12-02-scaffold-3-input-focus

## Task and Feature ID
- Task: Apply outline-only focus interaction (no extra border stroke) to all input fields across the app
- Feature ID: scaffold-3 / F-01 shell (PRD §4.1 accessibility)
- Branch: `piece/scaffold-3-auth`

## Plan
- Extended the global focus rule in `src/app/globals.css` to cover `input:focus`, `textarea:focus`, and `select:focus` with `outline: var(--size-border-focus) solid var(--color-focus); outline-offset: 2px; box-shadow: none;` so focused inputs never get a thickened border/stroke.
- Added Playwright E2E assertions in `tests/e2e/auth.e2e.ts` checking `outline-style: solid`, `outline-width: 2px`, `outline-offset: 2px`, `border-top-width: 1px`, and `box-shadow: none` when focusing an input.

## Files changed
- `src/app/globals.css`: Added outline-only `:focus` rule for `input`, `textarea`, and `select` with `box-shadow: none`.
- `tests/e2e/auth.e2e.ts`: Added assertions verifying focused input outline styling and unchanged 1px border.
- `docs/agent-reports/2026-12-02-scaffold-3-input-focus-plan.md` & `docs/agent-reports/2026-12-02-scaffold-3-input-focus.md`: Plan and completion report.

## Commands and outputs
```
$ pnpm build && pnpm typecheck && pnpm lint && pnpm format:check && pnpm check:pins && pnpm test && pnpm test:e2e && pnpm secrets:scan
✓ Compiled successfully in 12.2s
Finished TypeScript in 9.9s
$ tsc6 --noEmit
$ eslint .
$ prettier --check . — All matched files use Prettier code style!
$ node scripts/check-pins.mjs — All dependencies in package.json are pinned to exact versions.
$ vitest run — Test Files 3 passed (3), Tests 5 passed (5)
$ playwright test — 25 passed, 1 skipped (34.1s)
$ node scripts/secrets-scan.mjs — Secret scan passed: 0 findings.
```

## Done when lines
- [x] Focusing any `input`, `textarea`, or `select` shows only an offset outline with no extra border stroke or shadow: pass (verified in `tests/e2e/auth.e2e.ts`)
- [x] `pnpm verify` exits 0 and `pnpm secrets:scan` finds 0 issues: pass

## Permissions requested
- None

## Open questions hit
- None

## Learn this (reading grade 8)
- **What was built:** Focusing on any input box in the app now draws a clean outer outline spaced 2 pixels away instead of thickening the box border. This keeps every form crisp, accessible, and consistent with our links and buttons.
- **Everyday comparison:** It is like drawing a neat halo around a text box instead of tracing over its border with a thick marker.
- **How to see it:** Open `http://localhost:3000/login` or `http://localhost:3000/signup` and click or tab into an input field to see the offset black outline.
- **3 words from this piece:**
  - *Outline:* A ring drawn outside an element's border that does not shift layout size.
  - *Outline offset:* The small gap between an element's border and its focus outline.
  - *Focus state:* The visual highlight showing which form field is ready to receive typing.
- **Check before continue:** Click into both input boxes on `/login` and `/signup` to confirm only the clean offset outline appears.

## Next piece
- Piece 4: Dashboard shell (`/dashboard`) with sidebar, empty chat area, non-functional chat input, and `/not-built-yet` shared stub.
