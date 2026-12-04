# Report: Redirect to `/dashboard` After Login & Signup (F-01)

## Task and Feature ID
- **Feature ID:** F-01 (Sign-up and login flow → S4 Dashboard)
- **Goal:** Redirect users to `/dashboard` immediately upon successful login (and signup) from `/auth`.

## Files Changed
- `src/components/AuthForm/AuthForm.tsx` — added `useRouter()` and `router.push("/dashboard")` in `handleAuthenticated` after login/signup succeeds.
- `src/components/AuthForm/authClient.ts` — moved `normalizeField` and `formatCodeNotice` helpers here so `AuthForm.tsx` stays under the 300-line limit.
- `tests/e2e/auth.e2e.ts` — added Playwright E2E test verifying login submits and redirects to `/dashboard` with title `Dashboard | Sabi`.
- `docs/agent-reports/2026-12-05-f-01-login-dashboard-redirect.md`.

## Commands and Outputs

### `pnpm verify`
```text
$ pnpm build && pnpm typecheck && pnpm lint && pnpm format:check && pnpm check:pins && pnpm test && pnpm test:e2e && pnpm secrets:scan
✓ Compiled successfully in 20.0s
✓ Generating static pages using 3 workers (11/11) in 1733ms
$ tsc6 --noEmit
$ eslint .
$ prettier --check .
All matched files use Prettier code style!
$ node scripts/check-pins.mjs
All dependencies in package.json are pinned to exact versions.
$ vitest run
 Test Files  9 passed (9)
      Tests  31 passed (31)
$ playwright test
  1 skipped
  29 passed (56.4s)
$ node scripts/secrets-scan.mjs
Secret scan passed: 0 findings.
```
Exit code: `0`.

## Done When Checklist
- Successful login redirects user to `/dashboard` — **PASS** (`tests/e2e/auth.e2e.ts` on Mobile + Desktop Chrome)
- `pnpm verify` exits `0` & `pnpm secrets:scan` exits `0` — **PASS**
