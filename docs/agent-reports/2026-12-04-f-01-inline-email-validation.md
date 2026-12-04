# Report: 2026-12-04-f-01-inline-email-validation

## Task and Feature ID
- Task: Display inline `"Enter a valid email address"` validation message while typing an invalid email and clear it immediately once valid
- Feature ID: F-01 (PRD §3.4 S2, §4.1 accessibility)
- Branch: `piece/scaffold-3-auth`

## Plan
- Added `invalidEmailInline: "Enter a valid email address"` to `src/content/auth.ts`.
- Added `shouldShowEmailError(raw)` in `src/components/AuthForm/authClient.ts` so the message triggers as soon as the user types email characters (letters or `@`) and disappears immediately once the email matches `EMAIL_RE` (while avoiding false errors on numeric phone input).
- Updated `ContactField` in `src/components/AuthForm/AuthFields.tsx` to render `<p id="auth-contact-error" role="alert">` linked via `aria-invalid` and `aria-describedby`.
- Styled `.fieldError` in `src/components/AuthForm/AuthForm.module.css` using pure black-and-white tokens.
- Added Playwright E2E assertions in `tests/e2e/auth.e2e.ts` verifying the message appears on incomplete email, sets `aria-invalid="true"`, and disappears immediately once valid.

## Files changed
- `src/content/auth.ts`: Added `invalidEmailInline`.
- `src/components/AuthForm/authClient.ts`: Added `shouldShowEmailError`.
- `src/components/AuthForm/AuthFields.tsx`: Rendered accessible inline email validation message in `ContactField`.
- `src/components/AuthForm/AuthForm.module.css`: Added `.fieldError` style.
- `tests/e2e/auth.e2e.ts`: Added inline email validation assertions.
- `docs/agent-reports/2026-12-04-f-01-inline-email-validation-plan.md` & `docs/agent-reports/2026-12-04-f-01-inline-email-validation.md`: Plan and completion report.

## Commands and outputs
```
$ pnpm build && pnpm typecheck && pnpm lint && pnpm format:check && pnpm check:pins && pnpm test && pnpm test:e2e && pnpm secrets:scan
✓ Compiled successfully in 16.4s
Finished TypeScript in 17.2s
$ tsc6 --noEmit
$ eslint .
$ prettier --check . — All matched files use Prettier code style!
$ node scripts/check-pins.mjs — All dependencies in package.json are pinned to exact versions.
$ vitest run — Test Files 4 passed (4), Tests 10 passed (10)
$ playwright test — 23 passed, 1 skipped (39.6s)
$ node scripts/secrets-scan.mjs — Secret scan passed: 0 findings.
```

## Done when lines
- [x] `"Enter a valid email address"` appears inline while typing an incomplete/invalid email: pass (verified in `tests/e2e/auth.e2e.ts`)
- [x] Message disappears immediately the moment a valid email address is entered: pass (verified in `tests/e2e/auth.e2e.ts`)
- [x] Accessible linkage via `aria-invalid`, `aria-describedby`, and `role="alert"`, with 0 axe violations: pass
- [x] `pnpm verify` exits 0 and `pnpm secrets:scan` finds 0 issues: pass

## Permissions requested
- None

## Open questions hit
- None

## Learn this (reading grade 8)
- **What was built:** As soon as a student begins typing an email address on `/auth`, a helpful inline note saying "Enter a valid email address" appears right below the input box. The instant they finish typing a valid email, the message vanishes automatically.
- **Everyday comparison:** It is like a spellcheck helper that gently taps your shoulder while a word is incomplete and steps back the second you finish spelling it right.
- **How to see it:** Open `http://localhost:3000/auth` and type `student@school` — the message appears right below the box. Add `.edu.ng` and watch it disappear right away.
- **3 words from this piece:**
  - *Inline validation:* Live feedback shown right next to a form field as you type.
  - *aria-describedby:* An accessibility link connecting an input box to its helper or error message.
  - *aria-invalid:* A flag telling screen readers that a field's current value is not valid yet.
- **Check before continue:** Type a partial email in `/auth`, confirm the message shows, finish the email, and confirm it disappears immediately.

## Next piece
- Piece 4: Dashboard shell (`/dashboard`) with sidebar, empty chat area, non-functional chat input, and `/not-built-yet` shared stub.
