# Report: 2026-12-02-scaffold-3-auth-placeholders

## Task and Feature ID
- Task: Remove placeholder attributes from authentication input fields
- Feature ID: scaffold-3 / F-01 shell (PRD §3.4 S2)
- Branch: `piece/scaffold-3-auth`

## Plan
- Removed `placeholder` attributes from `#auth-contact` and `#auth-code` inputs in `src/components/AuthForm/AuthForm.tsx`.
- Removed unused `contactPlaceholder` and `codePlaceholder` strings from `src/content/auth.ts`.
- Added Playwright E2E assertions in `tests/e2e/auth.e2e.ts` confirming neither input has a `placeholder` attribute on `/login` or `/signup`.

## Files changed
- `src/content/auth.ts`: Removed `contactPlaceholder` and `codePlaceholder`.
- `src/components/AuthForm/AuthForm.tsx`: Removed `placeholder` props from `ContactField` and `CodeField` inputs.
- `tests/e2e/auth.e2e.ts`: Added assertions verifying inputs have no `placeholder` attribute.
- `docs/agent-reports/2026-12-02-scaffold-3-auth-placeholders-plan.md` & `docs/agent-reports/2026-12-02-scaffold-3-auth-placeholders.md`: Plan and completion report.

## Commands and outputs
```
$ pnpm build && pnpm typecheck && pnpm lint && pnpm format:check && pnpm check:pins && pnpm test && pnpm test:e2e && pnpm secrets:scan
✓ Compiled successfully in 13.0s
Finished TypeScript in 21.5s
$ tsc6 --noEmit
$ eslint .
$ prettier --check . — All matched files use Prettier code style!
$ node scripts/check-pins.mjs — All dependencies in package.json are pinned to exact versions.
$ vitest run — Test Files 3 passed (3), Tests 5 passed (5)
$ playwright test — 25 passed, 1 skipped (1.7m)
$ node scripts/secrets-scan.mjs — Secret scan passed: 0 findings.
```

## Done when lines
- [x] Auth input fields have no `placeholder` attributes: pass (verified in `tests/e2e/auth.e2e.ts`)
- [x] `pnpm verify` exits 0 and `pnpm secrets:scan` finds 0 issues: pass

## Permissions requested
- None

## Open questions hit
- None

## Learn this (reading grade 8)
- **What was built:** We removed the placeholder text inside both input boxes on the login and sign-up pages so the boxes stay completely blank and clean. The clear labels above each field remain so every user still knows what to type.
- **Everyday comparison:** It is like using blank lines on a clean paper form where the printed label above each line tells you what to write.
- **How to see it:** Open `http://localhost:3000/login` or `http://localhost:3000/signup` and confirm both input boxes are empty with no placeholder text inside.
- **3 words from this piece:**
  - *Placeholder:* Sample grey text shown inside an empty input box before you type.
  - *Label:* The permanent title placed above an input field for both sighted users and screen readers.
  - *Attribute:* A named setting on an HTML tag, such as `placeholder` or `required`.
- **Check before continue:** Check both `/login` and `/signup` to confirm both inputs are clean and empty.

## Next piece
- Piece 4: Dashboard shell (`/dashboard`) with sidebar, empty chat area, non-functional chat input, and `/not-built-yet` shared stub.
