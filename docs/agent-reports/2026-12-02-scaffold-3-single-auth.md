# Report: 2026-12-02-scaffold-3-single-auth

## Task and Feature ID
- Task: Consolidate `/login` and `/signup` into a single `/auth` page rendering all auth forms conditionally
- Feature ID: scaffold-3 / F-01 shell (PRD §3.4 S2)
- Branch: `piece/scaffold-3-auth`

## Plan
- Removed separate routes `src/app/login/page.tsx` and `src/app/signup/page.tsx`.
- Created a single route `src/app/auth/page.tsx` rendering `<AuthForm />`.
- Updated `src/components/AuthForm/AuthForm.tsx` and `AuthForm.module.css` with internal `mode` state (`"signup" | "login"`), accessible `Sign up` / `Log in` mode tabs, conditional form rendering on `/auth`, bottom mode-switch button, and dynamic `document.title` sync (`Sign up | Sabi` / `Login | Sabi`).
- Updated header "Get Started" CTA (`src/components/Header/Header.tsx`) and hero CTAs (`src/app/HomeClient.tsx`) to link to `/auth`.
- Updated `tests/e2e/home.e2e.ts` and `tests/e2e/auth.e2e.ts` to verify single-page conditional switching on `/auth`, dynamic titles, outline-only focus, no placeholders, and 0 axe accessibility violations.

## Files changed
- `deleted`: `src/app/login/page.tsx`, `src/app/signup/page.tsx`
- `src/app/auth/page.tsx`: Single `/auth` route.
- `src/content/auth.ts`: Added tab labels, page titles, and mode aria label.
- `src/components/AuthForm/AuthForm.tsx`: Added conditional `signup` / `login` state, `ModeTabs`, dynamic `document.title`, and button-based switcher.
- `src/components/AuthForm/AuthForm.module.css`: Added `.tabRow`, `.tabBtn`, `.tabBtnActive`, and `.switchBtn`.
- `src/components/Header/Header.tsx`: Linked "Get Started" to `/auth`.
- `src/app/HomeClient.tsx`: Linked Hero CTAs to `/auth`.
- `tests/e2e/home.e2e.ts` & `tests/e2e/auth.e2e.ts`: Updated E2E tests for single `/auth` page.
- `docs/agent-reports/2026-12-02-scaffold-3-single-auth-plan.md` & `docs/agent-reports/2026-12-02-scaffold-3-single-auth.md`: Plan and completion report.

## Commands and outputs
```
$ pnpm build && pnpm typecheck && pnpm lint && pnpm format:check && pnpm check:pins && pnpm test && pnpm test:e2e && pnpm secrets:scan
$ next build
▲ Next.js 16.2.12 (Turbopack)
✓ Compiled successfully in 10.8s
Finished TypeScript in 8.3s

Route (app)
┌ ○ /
├ ○ /_not-found
└ ○ /auth

$ tsc6 --noEmit
$ eslint .
$ prettier --check . — All matched files use Prettier code style!
$ node scripts/check-pins.mjs — All dependencies in package.json are pinned to exact versions.
$ vitest run — Test Files 3 passed (3), Tests 5 passed (5)
$ playwright test — 23 passed, 1 skipped (38.7s)
$ node scripts/secrets-scan.mjs — Secret scan passed: 0 findings.
```

## Done when lines
- [x] Single `/auth` route renders Sign up and Log in forms conditionally on the same URL: pass (`tests/e2e/auth.e2e.ts`)
- [x] Dynamic `<head>` title updates between `Sign up | Sabi` and `Login | Sabi`: pass (`tests/e2e/auth.e2e.ts`)
- [x] Separate `/login` and `/signup` routes removed; all CTAs point to `/auth`: pass (`next build`, `tests/e2e/home.e2e.ts`)
- [x] Accessibility check passes with 0 violations on both Sign up and Log in modes: pass (`AxeBuilder`)
- [x] `pnpm verify` exits 0 and `pnpm secrets:scan` finds 0 issues: pass

## Permissions requested
- None (user explicitly instructed consolidating into one auth page).

## Open questions hit
- None

## Learn this (reading grade 8)
- **What was built:** Both the Sign up and Log in forms now live inside one `/auth` page. Users can switch between Sign up and Log in with the top tabs or the bottom toggle without leaving `/auth`, and the browser tab title updates automatically.
- **Everyday comparison:** It is like a two-sided registration card where you flip between "New Student" and "Returning Student" without walking to another desk.
- **How to see it:** Open `http://localhost:3000/auth` (or click "Get Started" from the header) and click between the "Sign up" and "Log in" tabs to watch the form and tab title switch in place.
- **3 words from this piece:**
  - *Single route:* One web address (`/auth`) that handles multiple related forms.
  - *Tablist:* A pair of buttons that lets you switch between views inside one card.
  - *State reset:* Clearing form notices when switching modes so old messages do not carry over.
- **Check before continue:** Click between "Sign up" and "Log in" on `/auth` and verify the URL stays at `/auth` while the form and tab title switch cleanly.

## Next piece
- Piece 4: Dashboard shell (`/dashboard`) with sidebar, empty chat area, non-functional chat input, and `/not-built-yet` shared stub.
