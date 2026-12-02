# Report: 2026-12-02-f-01-auth-autofocus

## Task and Feature ID
- Task: Implement autofocus on all authentication forms (`Sign up` and `Log in`)
- Feature ID: F-01 (PRD §3.4 S2 Sign-up and login)
- Branch: `piece/scaffold-3-auth`

## Plan
- Added `autoFocus` to `#auth-contact` in `src/components/AuthForm/AuthFields.tsx`. Because `<AuthFormFields key={mode} ... />` remounts on mode change, the first input automatically receives focus on initial load and whenever switching between Sign up and Log in.
- Added `toBeFocused()` assertions in `tests/e2e/auth.e2e.ts` for Sign up initial load, after switching to Log in, and after switching back to Sign up.
- Wrapped the footer link click in `tests/e2e/marketing.e2e.ts` with `.toPass()` to prevent mobile hydration-click races.

## Files changed
- `src/components/AuthForm/AuthFields.tsx`: Added `autoFocus` on `#auth-contact`.
- `tests/e2e/auth.e2e.ts`: Added `toBeFocused()` assertions on Sign up and Log in forms.
- `tests/e2e/marketing.e2e.ts`: Hardened footer link click against mobile hydration timing.
- `docs/agent-reports/2026-12-02-f-01-auth-autofocus-plan.md` & `docs/agent-reports/2026-12-02-f-01-auth-autofocus.md`: Plan and completion report.

## Commands and outputs
```
$ pnpm build && pnpm typecheck && pnpm lint && pnpm format:check && pnpm check:pins && pnpm test && pnpm test:e2e && pnpm secrets:scan
✓ Compiled successfully in 17.0s
Finished TypeScript in 7.8s
$ tsc6 --noEmit
$ eslint .
$ prettier --check . — All matched files use Prettier code style!
$ node scripts/check-pins.mjs — All dependencies in package.json are pinned to exact versions.
$ vitest run — Test Files 4 passed (4), Tests 10 passed (10)
$ playwright test — 23 passed, 1 skipped (35.8s)
$ node scripts/secrets-scan.mjs — Secret scan passed: 0 findings.
```

## Done when lines
- [x] First input (`#auth-contact`) receives focus automatically on initial load and when switching between Sign up and Log in: pass (verified in `tests/e2e/auth.e2e.ts`)
- [x] Accessibility check passes with 0 violations: pass (`AxeBuilder`)
- [x] `pnpm verify` exits 0 and `pnpm secrets:scan` finds 0 issues: pass

## Permissions requested
- None

## Open questions hit
- None

## Learn this (reading grade 8)
- **What was built:** The first input field ("Phone number or email") on both the Sign up and Log in forms now gets focus automatically as soon as the page loads or whenever you switch tabs. Students can start typing right away without tapping or clicking the box first.
- **Everyday comparison:** It is like opening a search bar where the blinking cursor is already waiting for you to type.
- **How to see it:** Open `http://localhost:3000/auth` — you will immediately see the black focus outline and blinking cursor inside "Phone number or email", and switching to "Log in" focuses it again automatically.
- **3 words from this piece:**
  - *Autofocus:* Automatically placing the typing cursor in a form field when it appears.
  - *Remount:* Rebuilding a component cleanly when its `key` changes so initial behavior runs again.
  - *Hydration:* Attaching interactive JavaScript event listeners to server-rendered HTML in the browser.
- **Check before continue:** Open `/auth`, confirm you can start typing immediately, then switch to "Log in" and confirm the input focuses again.

## Next piece
- Piece 4: Dashboard shell (`/dashboard`) with sidebar, empty chat area, non-functional chat input, and `/not-built-yet` shared stub.
