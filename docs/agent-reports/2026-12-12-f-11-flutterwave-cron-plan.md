# Plan: 48-Hour Flutterwave Payment Reconciliation Cron Job (F-11, EC-12)

- **Feature ID:** F-11 (PRD §3.2, §4.1 Security & Privacy, §5.2 EC-12, §5.3 OQ-08)
- **Goal:** Run a scheduled cron job every 48 hours (`0 0 */2 * *` via `vercel.json`) that fetches the last 48 hours of Flutterwave transactions, compares them with `PaymentEvent` in PostgreSQL, inserts missing records, fixes wrong statuses, and logs every fix using a privacy-safe structured logger (no card numbers, emails, or phone numbers).
- **Permissions requested (AGENTS.md Layer 4 items 2 & 5 — waiting for Lavanya's approval):**
  1. **Payment code:** Adding Flutterwave transaction reconciliation & status-correction logic alongside the existing Razorpay webhook.
  2. **Environment variables:** Adding `FLUTTERWAVE_SECRET_KEY=` and `CRON_SECRET=` to `.env.example` and `.env.local` (server-only, never `NEXT_PUBLIC_`).
- **Schema impact:** None required (reuses existing `PaymentEvent` table with `provider: "flutterwave"`).
- **Files to create/update (after approval):**
  1. `.env.example` & `.env.local` — add `FLUTTERWAVE_SECRET_KEY=` and `CRON_SECRET=`.
  2. `vercel.json` — register cron schedule `"0 0 */2 * *"` for `/api/cron/reconcile-flutterwave`.
  3. `src/lib/logger.ts` — privacy-safe structured logger (PRD §4.1 Privacy: redacts emails, phone numbers, and card numbers; never uses `console.*` directly in app routes).
  4. `src/lib/payments/flutterwave-reconcile.ts` — paginated Flutterwave `/v3/transactions` fetch for the last 48h window, comparison against `PaymentEvent`, insert missing / update wrong statuses, and structured fix logging.
  5. `src/app/api/cron/reconcile-flutterwave/route.ts` — `GET /api/cron/reconcile-flutterwave` protected by `Authorization: Bearer <CRON_SECRET>` (`crypto.timingSafeEqual`), returning reconciliation summary with `Cache-Control: no-store`.
  6. `tests/unit/f-11-flutterwave-reconcile.test.ts` & `tests/unit/privacy-payload.test.ts` — mocked Flutterwave API + real PostgreSQL reconciliation tests and privacy/Luhn assertions.
- **Applicable "Done when" lines:** PRD §3.2 F-11, §4.1 Security & Privacy, §5.2 EC-12.
- **EC / OQ IDs touched:** EC-12 (reconcile missed/pending payments), OQ-08 (payment provider).
- **Paid calls needed:** None (all tests mock Flutterwave HTTP responses).
