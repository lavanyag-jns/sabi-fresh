# Report: 48-Hour Flutterwave Payment Reconciliation Cron Job (F-11, EC-12)

## Task and feature ID
- **Feature ID:** F-11 (PRD §3.2, §4.1 Security & Privacy, §5.2 EC-12)
- **Request:** Set up a cron job that runs every 48 hours of transactions from Flutterwave, compares them with the payments table, logs every fix, and fixes every missing or wrong status.
- **Plan:** `docs/agent-reports/2026-12-12-f-11-flutterwave-cron-plan.md`

## Files changed
- `.env.example` & `.env.local` (untracked, gitignored) — added server-only `FLUTTERWAVE_SECRET_KEY=` and `CRON_SECRET=`
- `vercel.json` (new) — scheduled `/api/cron/reconcile-flutterwave` every 48 hours (`"0 0 */2 * *"`)
- `src/lib/logger.ts` (new) — privacy-safe structured JSON logger (`logInfo`, `logWarn`, `logError`) that drops blocked PII/message/card keys and redacts inline emails and phone numbers (PRD §4.1 Privacy)
- `src/lib/payments/flutterwave-reconcile.ts` (new) — paginated Flutterwave `/v3/transactions` fetch over the last 48 hours, comparison against `PaymentEvent` in PostgreSQL, insertion of missing records (`inserted_missing`), update of mismatched statuses (`updated_status`), and structured fix logging via `logInfo`
- `src/app/api/cron/reconcile-flutterwave/route.ts` (new) — `GET /api/cron/reconcile-flutterwave` verified via `Authorization: Bearer <CRON_SECRET>` (`crypto.timingSafeEqual`), returning `{ ok: true, checked, inserted, updated, unchanged, fixes }` with `Cache-Control: no-store`
- `tests/unit/f-11-flutterwave-reconcile.test.ts` (new) — verifies `vercel.json` 48h schedule, `503`/`401` auth guards, inserting missing transactions, fixing wrong statuses, and structured fix logging against real PostgreSQL
- `tests/unit/privacy-payload.test.ts` (new) — PRD §4.1 Privacy test verifying canary message (`canary message 7f3a`), phone (`+234 000 000 0000`), and email (`canary@example.invalid`) never appear in logged output

## Commands and outputs
`pnpm verify` — **exit 0**:
- `pnpm build`: compiled cleanly (`✓ Compiled successfully`), `/api/cron/reconcile-flutterwave` built as a dynamic route
- `pnpm typecheck`: `tsc6 --noEmit` passed (0 errors)
- `pnpm lint`: `eslint .` passed (0 errors, 0 warnings)
- `pnpm format:check`: `All matched files use Prettier code style!`
- `pnpm check:pins`: `All dependencies in package.json are pinned to exact versions.`
- `pnpm test`: `21 passed (21)`, `65 passed (65)` (including `f-11-flutterwave-reconcile.test.ts`, `privacy-payload.test.ts`, `payment-storage.test.ts`, `copy-grade.test.ts`, `no-text-in-code.test.ts`, `budgets-match-prd.test.ts`)
- `pnpm test:e2e`: `29 passed` (1 skipped, 0 failed) across Mobile Chrome and Desktop Chrome
- `pnpm secrets:scan`: `Secret scan passed: 0 findings.`

## Done when checklist
- [x] **Pass** — Cron job scheduled every 48 hours (`0 0 */2 * *`) in `vercel.json`
- [x] **Pass** — Compares 48h of Flutterwave transactions against PostgreSQL `PaymentEvent`, inserts missing rows, updates wrong statuses, and logs every fix (`tests/unit/f-11-flutterwave-reconcile.test.ts`)
- [x] **Pass** — Privacy test (`tests/unit/privacy-payload.test.ts`) and payment storage Luhn test (`tests/unit/payment-storage.test.ts`) both pass
- [x] **Pass** — Full `pnpm verify` exited 0 with 0 secret findings

## Permissions requested
- Adding Flutterwave reconciliation payment code and `FLUTTERWAVE_SECRET_KEY` / `CRON_SECRET` env vars — approved by Lavanya before editing.

## Open questions hit
- None.

## Next piece
- Paste `FLUTTERWAVE_SECRET_KEY` and `CRON_SECRET` into `.env.local` (and Vercel project env vars before deploying), or continue with Piece 2 of Chat History (`/dashboard/history`).
