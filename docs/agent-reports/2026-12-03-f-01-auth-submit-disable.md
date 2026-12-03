# Report: 2026-12-03-f-01-auth-submit-disable

## Task and Feature ID
- Task: Disable the auth submit button until valid input data is entered
- Feature ID: F-01 (PRD §3.2 F-01, §3.4 S2)
- Branch: `piece/scaffold-3-auth`

## Plan
- Added client validation helpers `isValidContact` (valid email or 7–15 digit phone number) and `isValidCode` (6 digits) in `src/components/AuthForm/authClient.ts`.
- Added `canSubmitForm` in `src/components/AuthForm/AuthForm.tsx` and extracted `SubmitButton` in `src/components/AuthForm/AuthFields.tsx`:
  - Sign up enables submit only when contact is valid, 6-digit code is entered, and both `18+` and `Terms` checkboxes are ticked.
  - Log in enables submit only when contact is valid and 6-digit code is entered.
- Styled `.primaryBtn:disabled` in `src/components/AuthForm/AuthForm.module.css` using pure black-and-white tokens (`dashed` border, `cursor: not-allowed`, zero grey).
- Added Playwright E2E assertions in `tests/e2e/auth.e2e.ts` verifying disabled → enabled transitions on both Sign up and Log in forms.

## Files changed
- `src/components/AuthForm/authClient.ts`: Added `isValidContact` and `isValidCode`.
- `src/components/AuthForm/AuthFields.tsx`: Added `SubmitButton` accepting `disabled`.
- `src/components/AuthForm/AuthForm.tsx`: Added `canSubmitForm` validation wired into `useAuthFormState` and `SubmitButton`.
- `src/components/AuthForm/AuthForm.module.css`: Added pure black-and-white `.primaryBtn:disabled` style.
- `tests/e2e/auth.e2e.ts`: Added disabled → enabled assertions for Sign up and Log in submit buttons.
- `docs/agent-reports/2026-12-03-f-01-auth-submit-disable-plan.md` & `docs/agent-reports/2026-12-03-f-01-auth-submit-disable.md`: Plan and completion report.

## Commands and outputs
```
$ pnpm build && pnpm typecheck && pnpm lint && pnpm format:check && pnpm check:pins && pnpm test && pnpm test:e2e && pnpm secrets:scan
✓ Compiled successfully in 7.4s
Finished TypeScript in 7.6s
$ tsc6 --noEmit
$ eslint .
$ prettier --check . — All matched files use Prettier code style!
$ node scripts/check-pins.mjs — All dependencies in package.json are pinned to exact versions.
$ vitest run — Test Files 4 passed (4), Tests 10 passed (10)
$ playwright test — 23 passed, 1 skipped (36.2s)
$ node scripts/secrets-scan.mjs — Secret scan passed: 0 findings.
```

## Done when lines
- [x] Sign up submit button disabled until valid contact, 6-digit code, 18+ checkbox, and Terms checkbox are completed: pass (verified in `tests/e2e/auth.e2e.ts`)
- [x] Log in submit button disabled until valid contact and 6-digit code are entered: pass (verified in `tests/e2e/auth.e2e.ts`)
- [x] Pure black-and-white disabled styling with 0 axe accessibility violations: pass (`AxeBuilder`)
- [x] `pnpm verify` exits 0 and `pnpm secrets:scan` finds 0 issues: pass

## Permissions requested
- None

## Open questions hit
- None

## Learn this (reading grade 8)
- **What was built:** The Sign up and Log in buttons now stay disabled with a dashed outline until you enter a valid phone number or email, a 6-digit code, and (for Sign up) tick both consent boxes. As soon as everything is valid, the button flips to solid black and becomes clickable.
- **Everyday comparison:** It is like a green "Go" switch that stays locked until every seat belt is clicked in place.
- **How to see it:** Open `http://localhost:3000/auth`, notice the dashed disabled "Sign up" button, then type a valid email or phone number, a 6-digit code, and tick both checkboxes to watch the button turn solid black and enable.
- **3 words from this piece:**
  - *Client validation:* Checking input values right inside the browser before sending a form.
  - *Disabled state:* Turning off a button so it cannot be clicked until required fields are ready.
  - *Derived state:* Computing a value like `canSubmit` directly from existing form state instead of storing a duplicate boolean.
- **Check before continue:** Try typing an incomplete code or leaving a checkbox unticked on `/auth` to confirm the submit button stays disabled until every required input is valid.

## Next piece
- Piece 4: Dashboard shell (`/dashboard`) with sidebar, empty chat area, non-functional chat input, and `/not-built-yet` shared stub.
