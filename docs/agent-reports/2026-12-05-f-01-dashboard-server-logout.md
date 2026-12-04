# Report: Server-Side Logout Button in Dashboard (F-01)

## Task and Feature ID
- **Feature ID:** F-01 (Session logout from Dashboard)
- **Goal:** Add a `Log out` button in the Dashboard sidebar backed by a 100% server-side logout action.

## Files Changed
- `src/app/dashboard/actions.ts` — added `"use server"` `logoutAction()` that reads the `HttpOnly` session cookie on the server (`getSessionCookieName()`), revokes the session row in PostgreSQL (`revokeSession()`), clears the cookie (`buildClearedSessionCookie()`), and redirects server-side to `/auth`.
- `src/content/dashboard.ts` — added `logoutButton: "Log out"`.
- `src/components/Dashboard/DashboardShell.tsx` & `DashboardShell.module.css` — added `<form action={logoutAction}>` with the `Log out` button anchored at the bottom of the sidebar.
- `tests/e2e/dashboard.e2e.ts` — verified clicking `Log out` in the dashboard sidebar executes server-side logout and redirects to `/auth` on Mobile Chrome and Desktop Chrome.
- `docs/agent-reports/2026-12-05-f-01-dashboard-server-logout.md`.

## Commands and Outputs

### `pnpm verify`
```text
$ pnpm build && pnpm typecheck && pnpm lint && pnpm format:check && pnpm check:pins && pnpm test && pnpm test:e2e && pnpm secrets:scan
✓ Compiled successfully in 37.2s
✓ Generating static pages using 3 workers (11/11) in 641ms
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
  29 passed (1.1m)
$ node scripts/secrets-scan.mjs
Secret scan passed: 0 findings.
```
Exit code: `0`.

## Done When Checklist
- `Log out` button visible in Dashboard sidebar (mobile & desktop) — **PASS** (`tests/e2e/dashboard.e2e.ts`)
- Logout runs 100% server-side (revokes PostgreSQL session, clears `HttpOnly` cookie, redirects to `/auth`) — **PASS** (`src/app/dashboard/actions.ts`, `tests/e2e/dashboard.e2e.ts`)
- `pnpm verify` exits `0` & `pnpm secrets:scan` exits `0` — **PASS**
