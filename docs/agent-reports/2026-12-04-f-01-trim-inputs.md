# Report: 2026-12-04-f-01-trim-inputs

## Task and Feature ID
- Task: Trim leading and trailing whitespace on blur and submit across all auth input fields
- Feature ID: F-01 (PRD §3.4 S2)
- Branch: `piece/scaffold-3-auth`

## Plan
- Added `onBlur` trimming to `#auth-contact` (`ContactField`) and `#auth-code` (`CodeField`) in `src/components/AuthForm/AuthFields.tsx`.
- Trimmed `contact` and `code` inside `handleSendCode` and `handleSubmit` in `src/components/AuthForm/AuthForm.tsx` (in addition to Zod `.trim()` server-side).
- Added Playwright E2E assertions in `tests/e2e/auth.e2e.ts` verifying padded values (`"  student@school.edu.ng  "`, `"  123456  "`) are trimmed cleanly on blur.

## Files changed
- `src/components/AuthForm/AuthFields.tsx`: Added `onBlur` trimming on both `#auth-contact` and `#auth-code`.
- `src/components/AuthForm/AuthForm.tsx`: Trimmed values on send-code and submit and extracted `formatCodeNotice` helper.
- `tests/e2e/auth.e2e.ts`: Added blur-trimming assertions for both input fields.
- `docs/agent-reports/2026-12-04-f-01-trim-inputs-plan.md` & `docs/agent-reports/2026-12-04-f-01-trim-inputs.md`: Plan and completion report.

## Commands and outputs
```
$ pnpm build && pnpm typecheck && pnpm lint && pnpm format:check && pnpm check:pins && pnpm test && pnpm test:e2e && pnpm secrets:scan
✓ Compiled successfully in 8.2s
Finished TypeScript in 12.3s
$ tsc6 --noEmit
$ eslint .
$ prettier --check . — All matched files use Prettier code style!
$ node scripts/check-pins.mjs — All dependencies in package.json are pinned to exact versions.
$ vitest run — Test Files 4 passed (4), Tests 10 passed (10)
$ playwright test — 23 passed, 1 skipped (29.1s)
$ node scripts/secrets-scan.mjs — Secret scan passed: 0 findings.
```

## Done when lines
- [x] `#auth-contact` and `#auth-code` trim whitespace on blur and submit: pass (verified in `tests/e2e/auth.e2e.ts`)
- [x] `pnpm verify` exits 0 and `pnpm secrets:scan` finds 0 issues: pass

## Permissions requested
- None

## Open questions hit
- None

## Learn this (reading grade 8)
- **What was built:** Both input boxes on `/auth` now automatically strip stray spaces at the start or end whenever you leave the box or submit the form. This stops accidental paste spaces from causing sign-in hiccups.
- **Everyday comparison:** It is like tidying off blank margins around a clipped note before filing it away.
- **How to see it:** Open `http://localhost:3000/auth`, type or paste an email with extra spaces around it, then tap the next field — the extra spaces disappear right away.
- **3 words from this piece:**
  - *Trim:* Removing extra whitespace from the beginning and end of a text string.
  - *Blur event:* The moment a user moves focus out of an input box.
  - *Defense in depth:* Cleaning input both in the browser UI and again on the server.
- **Check before continue:** Paste a padded email and code into `/auth` and confirm both clean up cleanly when you move out of each field.

## Next piece
- Piece 4: Dashboard shell (`/dashboard`) with sidebar, empty chat area, non-functional chat input, and `/not-built-yet` shared stub.
