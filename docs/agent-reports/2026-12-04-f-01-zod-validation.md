# Report: 2026-12-04-f-01-zod-validation

## Task and Feature ID
- Task: Install exact-pinned `zod@4.6.7` and move auth form + API request validation into shared Zod schemas
- Feature ID: F-01 (PRD §3.2 F-01, §3.4 S2)
- Branch: `piece/scaffold-3-auth`

## Plan
- Installed exact-pinned `zod@4.6.7` in `package.json` (`pnpm check:pins` verified).
- Created `src/lib/auth-schemas.ts` as the single source of truth for client and server auth validation (`emailSchema`, `phoneSchema`, `contactSchema`, `otpCodeSchema`, `sendCodeSchema`, `loginSchema`, `signupSchema`, plus `isValidContact`, `isValidCode`, `shouldShowEmailError`).
- Wired `sendCodeSchema`, `loginSchema`, and `signupSchema` into `/api/auth/send-code`, `/api/auth/login`, and `/api/auth/signup`.
- Updated `src/components/AuthForm/authClient.ts` to re-export the Zod-backed validation helpers so client and server validation stay 100% aligned.

## Files changed
- `package.json`, `pnpm-lock.yaml`: Added exact-pinned `zod@4.6.7`.
- `src/lib/auth-schemas.ts`: Shared Zod schemas and helper predicates.
- `src/app/api/auth/send-code/route.ts`: Validated request body with `sendCodeSchema`.
- `src/app/api/auth/login/route.ts`: Validated request body with `loginSchema`.
- `src/app/api/auth/signup/route.ts`: Validated request body with `signupSchema` (enforcing `isAdult: true` and `acceptedTerms: true`).
- `src/components/AuthForm/authClient.ts`: Replaced hand-written regex validators with re-exports from `src/lib/auth-schemas.ts`.
- `docs/agent-reports/2026-12-04-f-01-zod-validation-plan.md` & `docs/agent-reports/2026-12-04-f-01-zod-validation.md`: Plan and completion report.

## Commands and outputs
```
$ pnpm build && pnpm typecheck && pnpm lint && pnpm format:check && pnpm check:pins && pnpm test && pnpm test:e2e && pnpm secrets:scan
✓ Compiled successfully in 12.1s
Finished TypeScript in 9.3s
$ tsc6 --noEmit
$ eslint .
$ prettier --check . — All matched files use Prettier code style!
$ node scripts/check-pins.mjs — All dependencies in package.json are pinned to exact versions.
$ vitest run — Test Files 4 passed (4), Tests 10 passed (10)
$ playwright test — 23 passed, 1 skipped (36.8s)
$ node scripts/secrets-scan.mjs — Secret scan passed: 0 findings.
```

## Done when lines
- [x] `zod` pinned to exact version `4.6.7` (`pnpm check:pins` exits 0): pass
- [x] Shared Zod schemas validate both client form inputs and server API requests: pass (`vitest run`, `playwright test`)
- [x] `pnpm verify` exits 0 and `pnpm secrets:scan` finds 0 issues: pass

## Permissions requested
- Approved by Lavanya prior to installing `zod@4.6.7`.

## Open questions hit
- None

## Learn this (reading grade 8)
- **What was built:** We installed Zod `4.6.7` and put all auth validation rules (email, phone number, 6-digit code, 18+ box, and Terms box) into one shared file (`src/lib/auth-schemas.ts`). Both the browser form and the server API routes now use the exact same rules.
- **Everyday comparison:** It is like using one master checklist at both the front door and the registration desk so the rules always match.
- **How to see it:** Open `src/lib/auth-schemas.ts` to see all auth schemas in one place, and run `pnpm test` to verify them automatically.
- **3 words from this piece:**
  - *Schema:* A written blueprint describing what valid data must look like.
  - *Safe parse:* Checking untrusted input against a schema and getting either clean data or clear errors without crashing.
  - *Single source of truth:* Keeping one shared definition so client and server never drift apart.
- **Check before continue:** Try entering invalid emails or short codes on `/auth` to confirm inline validation and submit disabling still respond cleanly.

## Next piece
- Piece 4: Dashboard shell (`/dashboard`) with sidebar, empty chat area, non-functional chat input, and `/not-built-yet` shared stub.
