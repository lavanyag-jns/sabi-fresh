# Plan: Razorpay Payment Webhook Endpoint (F-11)

- **Feature ID:** F-11 (PRD §3.2, §4.1 Security, §5.2 EC-12, §5.3 OQ-08)
- **Goal:** Create a secure, idempotent `POST /api/webhooks/razorpay` endpoint that verifies Razorpay HMAC-SHA256 signatures against `RAZORPAY_WEBHOOK_SECRET`, handles core lifecycle events (`payment.captured`, `payment.failed`, `order.paid`, `subscription.cancelled`), and persists strictly non-card payment metadata to PostgreSQL.
- **Permissions requested (AGENTS.md Layer 4 items 2 & 5 — waiting for Lavanya's approval):**
  1. **Payment code & OQ-08:** Confirm proceeding with Razorpay as the F-11 payment provider for this webhook endpoint (PRD §5.3 OQ-08 currently lists Paystack/Flutterwave as open).
  2. **Database schema change (`prisma/schema.prisma`):** Add a `PaymentEvent` table (unique `eventId` for webhook idempotency; stores only `provider`, `eventId`, `eventType`, `orderId`, `paymentId`, `userId`, `amountSubunits`, `currency`, `status`, `createdAt` — zero card numbers or raw card payloads) and push to local PostgreSQL.
- **Files to change (after approval):**
  1. `prisma/schema.prisma` — add `PaymentEvent` model (no card fields).
  2. `src/lib/payments/razorpay-webhook.ts` — server-only HMAC-SHA256 verification (`crypto.timingSafeEqual` over raw request body using `RAZORPAY_WEBHOOK_SECRET`), Zod payload validation, strict non-card field extraction, and idempotent `recordPaymentEvent()`.
  3. `src/app/api/webhooks/razorpay/route.ts` — `POST /api/webhooks/razorpay` reading raw text body (`request.text()`), verifying `x-razorpay-signature` and `x-razorpay-event-id`, returning `503` if unconfigured, `400` on invalid signature/JSON, and `200` on processed or already-seen (idempotent) events with `Cache-Control: no-store`.
  4. `tests/unit/f-11-razorpay-webhook.test.ts` — offline unit + DB tests covering valid HMAC signature, invalid/missing signature rejection, idempotent duplicate delivery, failed payment status, and unconfigured secret handling.
  5. `tests/unit/payment-storage.test.ts` — cross-cutting PRD §4.1 Security test verifying that no saved field in `PaymentEvent` contains any 13–19 digit Luhn-valid card number (even if a test payload includes card metadata).
- **Applicable "Done when" lines (PRD §3.2 F-11 & §4.1 Security):**
  - Sabi stores no card numbers (verified by `payment-storage.test.ts`).
  - Failed payment events are recorded as failed and never unlock a paid plan.
  - Duplicate webhook deliveries are safely deduplicated via `eventId`.
- **EC / OQ IDs touched:** EC-12 (webhook reconciliation), OQ-08 (payment provider).
- **Paid calls needed:** None (all webhook tests use signed local fixtures).
