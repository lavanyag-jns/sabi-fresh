# Report: 2026-12-02-scaffold-3-auth

## Task and Feature ID
- Task: Build authentication pages (`/login` and `/signup`) with passwordless one-time code UI, 18+ confirmation, and Terms acceptance
- Feature ID: scaffold-3 / F-01 shell (PRD §3.4 S2 Sign-up and login, PRD §4.1 accessibility & responsiveness)
- Branch: `piece/scaffold-3-auth`

## Plan
- Created `src/content/auth.ts` containing all user-facing authentication copy (reading grade <= 8).
- Created reusable `src/components/AuthForm/AuthForm.tsx` and `src/components/AuthForm/AuthForm.module.css` using strictly black-and-white tokens from `src/styles/tokens.css`, 44px minimum touch targets, phone/email input, one-time code input with Send/Resend trigger, zero password inputs, and required `"I am 18 or older"` + `"I accept the Terms and Privacy Notice"` checkboxes on sign-up.
- Created server routes `src/app/login/page.tsx` (`Login | Sabi`) and `src/app/signup/page.tsx` (`Sign up | Sabi`).
- Added `authContent` to `tests/unit/copy-grade.test.ts` and created `tests/e2e/auth.e2e.ts` testing `/login`, `/signup`, cross-navigation with `/`, passwordless form controls, and axe accessibility across 360px and 1920px viewports.

## Files changed
- `src/content/auth.ts`: Auth labels, placeholders, notices, and metadata titles.
- `src/components/AuthForm/AuthForm.tsx`: Shared client form for `"login"` and `"signup"` modes (all functions <= 40 lines).
- `src/components/AuthForm/AuthForm.module.css`: Minimal phone-first black-and-white auth layout.
- `src/app/login/page.tsx`: `/login` route with `Login | Sabi` title.
- `src/app/signup/page.tsx`: `/signup` route with `Sign up | Sabi` title.
- `tests/unit/copy-grade.test.ts`: Added `authContent` to reading-grade check.
- `tests/e2e/auth.e2e.ts`: E2E + axe accessibility tests for `/login`, `/signup`, and auth navigation flows.
- `docs/agent-reports/2026-12-02-scaffold-3-auth-plan.md` & `docs/agent-reports/2026-12-02-scaffold-3-auth.md`: Plan and completion report.

## Commands and outputs
```
$ pnpm build && pnpm typecheck && pnpm lint && pnpm format:check && pnpm check:pins && pnpm test && pnpm test:e2e && pnpm secrets:scan
$ next build
▲ Next.js 16.2.12 (Turbopack)

  Creating an optimized production build ...
✓ Compiled successfully in 16.9s
  Running TypeScript ...
  Finished TypeScript in 12.5s ...
  Collecting page data using 3 workers ...
  Generating static pages using 3 workers (0/5) ...
✓ Generating static pages using 3 workers (5/5) in 344ms
  Finalizing page optimization ...

Route (app)
┌ ○ /
├ ○ /_not-found
├ ○ /login
└ ○ /signup

○  (Static)  prerendered as static content

$ tsc6 --noEmit
$ eslint .
$ prettier --check .
Checking formatting...
All matched files use Prettier code style!
$ node scripts/check-pins.mjs
All dependencies in package.json are pinned to exact versions.
$ vitest run
 RUN  v5.1.2 C:/Users/91725/Desktop/sabi fresh

 ✓ tests/unit/budgets-match-prd.test.ts (3 tests) 6ms
 ✓ tests/unit/copy-grade.test.ts (1 test) 6ms
 ✓ tests/unit/no-text-in-code.test.ts (1 test) 47ms

 Test Files  3 passed (3)
      Tests  5 passed (5)
   Duration  744ms

$ playwright test

Running 26 tests using 2 workers
  1 skipped
  25 passed (33.6s)

$ node scripts/secrets-scan.mjs
Note: gitleaks not found on PATH. Running fallback secret scan...
Secret scan passed: 0 findings.
```

## Done when lines
- [x] `/login` and `/signup` routes render with dynamic titles (`Login | Sabi`, `Sign up | Sabi`): pass (`tests/e2e/auth.e2e.ts`)
- [x] Passwordless one-time code UI with phone/email field, code field, and Send/Resend code button (zero password fields): pass (`tests/e2e/auth.e2e.ts`)
- [x] `/signup` includes required `"I am 18 or older"` and `"I accept the Terms and Privacy Notice"` checkboxes: pass (`tests/e2e/auth.e2e.ts`)
- [x] Cross-navigation between `/`, `/signup`, and `/login` works cleanly: pass (`tests/e2e/auth.e2e.ts`)
- [x] Pure black-and-white tokens, reading grade <= 8, 0 axe accessibility violations on 360px and 1920px: pass (`vitest run`, `playwright test`)
- [x] `pnpm verify` exits 0 and `pnpm secrets:scan` finds 0 issues: pass

## Permissions requested
- None

## Open questions hit
- OQ-04 (18+ age confirmation rule): Included required `"I am 18 or older"` checkbox on `/signup` per PRD §3.4 S2.
- No SMS/email/database provider connected yet (shell only; awaiting Tech stack TBD decisions).

## Learn this (reading grade 8)
- **What was built:** We created the `/login` and `/signup` pages for Sabi using one-time codes instead of passwords. Students enter their phone number or email and a one-time code, and new users on `/signup` also tick the 18+ age box and Terms box.
- **Everyday comparison:** It works like checking into an exam hall with a temporary pass code sent to your phone, so you never have to memorize another password.
- **How to see it:** Open `http://localhost:3000` and click "Get Started" to open `/signup`, or visit `http://localhost:3000/login` directly. Try clicking "Send code" and switching between Login and Sign up.
- **3 words from this piece:**
  - *One-time code:* A short, single-use number sent to your phone or email to verify it is you.
  - *Passwordless:* Signing in without creating or remembering a password.
  - *Consent box:* A required checkbox confirming your age and agreement to the Terms before creating an account.
- **Check before continue:** Visit both `/login` and `/signup`, confirm there is no password field, and check that `/signup` shows both the 18+ and Terms checkboxes.

## Next piece
- Piece 4: Dashboard shell (`/dashboard`) with sidebar (New chat, History, Study mode, Settings), empty chat area, non-functional chat input, and `/not-built-yet` shared stub.
