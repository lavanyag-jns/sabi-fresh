# Report: 2026-12-04-f-01-lowercase-submit

## Task and Feature ID
- Task: Normalize all input fields to lowercase upon submission
- Feature ID: F-01 (PRD §3.4 S2)
- Branch: `piece/scaffold-3-auth`

## Plan
- Added `normalizeField` (`.trim().toLowerCase()`) and `submitAuthForm` in `src/components/AuthForm/AuthForm.tsx` so both `handleSendCode` and `handleSubmit` convert all input fields (`contact`, `code`) to lowercase in both UI state and submitted payloads.
- Added `.toLowerCase()` to `contactSchema` and `otpCodeSchema` in `src/lib/auth-schemas.ts` so server-side Zod parsing enforces lowercase consistently.
- Added a Playwright E2E assertion in `tests/e2e/auth.e2e.ts` verifying mixed-case `"E2E-Student@Example.INVALID"` converts to `"e2e-student@example.invalid"` upon submission/code request.

## Files changed
- `src/lib/auth-schemas.ts`: Added `.toLowerCase()` to `contactSchema` and `otpCodeSchema`.
- `src/components/AuthForm/AuthForm.tsx`: Added `normalizeField` and `submitAuthForm` converting inputs to lowercase on send-code and form submission.
- `tests/e2e/auth.e2e.ts`: Added mixed-case → lowercase assertion.
- `docs/agent-reports/2026-12-04-f-01-lowercase-submit-plan.md` & `docs/agent-reports/2026-12-04-f-01-lowercase-submit.md`: Plan and completion report.

## Commands and outputs
```
$ pnpm build && pnpm typecheck && pnpm lint && pnpm format:check && pnpm check:pins && pnpm test && pnpm test:e2e && pnpm secrets:scan
✓ Compiled successfully in 6.6s
Finished TypeScript in 5.8s
$ tsc6 --noEmit
$ eslint .
$ prettier --check . — All matched files use Prettier code style!
$ node scripts/check-pins.mjs — All dependencies in package.json are pinned to exact versions.
$ vitest run — Test Files 4 passed (4), Tests 10 passed (10)
$ playwright test — 23 passed, 1 skipped (26.9s)
$ node scripts/secrets-scan.mjs — Secret scan passed: 0 findings.
```

## Done when lines
- [x] All auth input fields normalize to lowercase in UI state and API payloads upon submission: pass (verified in `tests/e2e/auth.e2e.ts`)
- [x] Shared Zod schemas enforce `.toLowerCase()` server-side: pass (`src/lib/auth-schemas.ts`)
- [x] `pnpm verify` exits 0 and `pnpm secrets:scan` finds 0 issues: pass

## Permissions requested
- None

## Open questions hit
- None

## Learn this (reading grade 8)
- **What was built:** Whenever a student submits an auth form or requests a code, every input field automatically converts uppercase letters to lowercase before sending to the server. That way `Student@School.EDU.NG` and `student@school.edu.ng` always match the same account.
- **Everyday comparison:** It is like writing every student's email in neat lowercase letters on the attendance sheet so no one gets listed twice.
- **How to see it:** Open `http://localhost:3000/auth`, type `Student@School.EDU.NG`, and click "Send code" or submit — the input immediately switches to `student@school.edu.ng`.
- **3 words from this piece:**
  - *Normalization:* Turning varied user inputs (like mixed-case letters) into one standard format.
  - *Lowercase:* Converting capital letters (`A–Z`) into small letters (`a–z`).
  - *Payload:* The JSON data sent from the browser form to the server API.
- **Check before continue:** Enter a mixed-case email on `/auth` and click "Send code" to watch it snap to lowercase cleanly.

## Next piece
- Piece 4: Dashboard shell (`/dashboard`) with sidebar, empty chat area, non-functional chat input, and `/not-built-yet` shared stub.
