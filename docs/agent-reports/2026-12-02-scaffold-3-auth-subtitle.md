# Report: 2026-12-02-scaffold-3-auth-subtitle

## Task and Feature ID
- Task: Remove `"Use your phone or email. No password is needed."` from the auth sign-up page
- Feature ID: scaffold-3 / F-01 shell (PRD §3.4 S2)
- Branch: `piece/scaffold-3-auth`

## Plan
- Removed `signupSubtitle` from `src/content/auth.ts`.
- Rendered the subtitle paragraph in `src/components/AuthForm/AuthForm.tsx` only for login mode (`!isSignup`).
- Added an assertion in `tests/e2e/auth.e2e.ts` confirming the removed string does not appear on `/signup`.

## Files changed
- `src/content/auth.ts`: Removed `signupSubtitle`.
- `src/components/AuthForm/AuthForm.tsx`: Conditionally rendered `loginSubtitle` only on `/login`.
- `tests/e2e/auth.e2e.ts`: Added assertion checking `"Use your phone or email. No password is needed."` has count 0 on `/signup`.
- `docs/agent-reports/2026-12-02-scaffold-3-auth-subtitle-plan.md` & `docs/agent-reports/2026-12-02-scaffold-3-auth-subtitle.md`: Plan and completion report.

## Commands and outputs
```
$ pnpm build && pnpm typecheck && pnpm lint && pnpm format:check && pnpm check:pins && pnpm test && pnpm test:e2e && pnpm secrets:scan
✓ Compiled successfully in 6.6s
Finished TypeScript in 6.0s
$ tsc6 --noEmit
$ eslint .
$ prettier --check . — All matched files use Prettier code style!
$ node scripts/check-pins.mjs — All dependencies in package.json are pinned to exact versions.
$ vitest run — Test Files 3 passed (3), Tests 5 passed (5)
$ playwright test — 25 passed, 1 skipped (40.9s)
$ node scripts/secrets-scan.mjs — Secret scan passed: 0 findings.
```

## Done when lines
- [x] `"Use your phone or email. No password is needed."` removed from `/signup`: pass (verified in `tests/e2e/auth.e2e.ts`)
- [x] `pnpm verify` exits 0 and `pnpm secrets:scan` finds 0 issues: pass

## Permissions requested
- None

## Open questions hit
- None

## Learn this (reading grade 8)
- **What was built:** We removed the extra subtitle line from the sign-up card so the form starts right below the heading. The login page stays unchanged and clean.
- **Everyday comparison:** It is like deleting a short note under a form title when the fields below already explain themselves.
- **How to see it:** Open `http://localhost:3000/signup` to see the heading go straight into the phone or email field.
- **3 words from this piece:**
  - *Subtitle:* A short line of helper text placed directly below a heading.
  - *Conditional render:* Showing an element only in certain states, like login mode.
  - *Assertion:* A test check confirming a piece of text is present or absent.
- **Check before continue:** Open `/signup` and confirm the extra subtitle sentence is gone.

## Next piece
- Piece 4: Dashboard shell (`/dashboard`) with sidebar, empty chat area, non-functional chat input, and `/not-built-yet` shared stub.
