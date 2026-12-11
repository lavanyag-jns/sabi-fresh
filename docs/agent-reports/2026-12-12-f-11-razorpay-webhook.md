# Report: Razorpay Payment Webhook Endpoint (F-11)

## Task and feature ID
- **Feature ID:** F-11 (PRD §3.2, §4.1 Security, §5.2 EC-12, §5.3 OQ-08)
- **Request:** Create a secure, idempotent webhook endpoint for the integrated Razorpay payment system.
- **Plan:** `docs/agent-reports/2026-12-12-f-11-razorpay-webhook-plan.md`

## Files changed
- `prisma/schema.prisma` — added `PaymentEvent` table (`eventId` unique for idempotency; stores only non-card metadata: `provider`, `eventId`, `eventType`, `orderId`, `paymentId`, `userId`, `amountSubunits`, `currency`, `status`, `createdAt`). Pushed to local PostgreSQL (`prisma generate`, `prisma db push`).
- `src/lib/payments/razorpay-webhook.ts` (new) — server-only HMAC-SHA256 signature verification (`crypto.timingSafeEqual` over raw request body against `RAZORPAY_WEBHOOK_SECRET`), Zod payload validation, strict non-card field extraction, and idempotent `recordRazorpayWebhookEvent()`.
- `src/app/api/webhooks/razorpay/route.ts` (new) — `POST /api/webhooks/razorpay` reading raw body via `request.text()`, returning `503` if unconfigured, `400` on invalid signature/payload, and `200` on recorded, duplicate, or ignored events with `Cache-Control: no-store`.
- `tests/unit/f-11-razorpay-webhook.test.ts` (new) — tests HMAC-SHA256 verification, unconfigured secret `503`, bad signature `400`, captured/failed recording, and idempotent duplicate delivery.
- `tests/unit/payment-storage.test.ts` (new) — PRD §4.1 Security cross-cutting test confirming zero 13–19 digit Luhn-valid card numbers are ever persisted in any `PaymentEvent` column even when a test-mode payload contains a published test card.

## Commands and outputs
`pnpm verify` — **exit 0**:
- `pnpm build`: compiled cleanly (`✓ Compiled successfully`), `/api/webhooks/razorpay` generated as a dynamic server route
- `pnpm typecheck`: `tsc6 --noEmit` passed (0 errors)
- `pnpm lint`: `eslint .` passed (0 errors, 0 warnings)
- `pnpm format:check`: `All matched files use Prettier code style!`
- `pnpm check:pins`: `All dependencies in package.json are pinned to exact versions.`
- `pnpm test`: `19 passed (19)`, `61 passed (61)` (including `f-11-razorpay-webhook.test.ts` and `payment-storage.test.ts`)
- `pnpm test:e2e`: `29 passed` (1 skipped, 0 failed) across Mobile Chrome and Desktop Chrome
- `pnpm secrets:scan`: `Secret scan passed: 0 findings.`

## Done when checklist
- [x] **Pass** — `POST /api/webhooks/razorpay` verifies `x-razorpay-signature` over raw request body using `HMAC-SHA256` + `crypto.timingSafeEqual` (`tests/unit/f-11-razorpay-webhook.test.ts`)
- [x] **Pass** — Duplicate webhook deliveries are deduplicated via unique `eventId` without creating duplicate rows (`tests/unit/f-11-razorpay-webhook.test.ts`)
- [x] **Pass** — Failed payments are recorded with `status: "failed"` (`tests/unit/f-11-razorpay-webhook.test.ts`)
- [x] **Pass** — PRD §4.1 Security: zero card numbers persisted in any saved field (`tests/unit/payment-storage.test.ts` Luhn check passed)
- [x] **Pass** — Full `pnpm verify` exited 0 with 0 secret findings

## Permissions requested
- Razorpay webhook payment code & `PaymentEvent` schema change — approved by Lavanya before editing.

## Open questions hit
- PRD §5.3 OQ-08 notes Paystack/Flutterwave; Lavanya explicitly selected Razorpay for this webhook endpoint.

## Next piece
- Either build Piece 2 of F-08 (Chat History `/dashboard/history` UI + `/api/conversations` routes) or build the Razorpay server-side order creation (`POST /api/payments/order`) + checkout verification (`POST /api/payments/verify`) endpoints once plan prices and currency are chosen.
