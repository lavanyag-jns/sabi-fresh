# Report: 100% Backend API Rate-Limit Coverage & Targeted Zod Validation (F-01, F-11, F-13)

## Task and feature ID
- **Feature ID:** F-01, F-11, F-13 (PRD §4.1 Security)
- **Request:** Add PostgreSQL rate limiting to all remaining high-priority and medium-priority backend API routes, keeping Zod validation only where inputs are parsed.

## Files changed
- `src/app/api/subscriptions/route.ts` — added per-user rate limits (`60 / 15 min` on `GET`, `30 / 15 min` on `POST`); Zod `subscriptionChangeSchema` validates `POST` body.
- `src/app/api/webhooks/razorpay/route.ts` — added per-IP flood rate limit (`120 / 1 min` via `getClientIpKey`); HMAC-SHA256 + Zod `razorpayWebhookPayloadSchema` validate `POST`.
- `src/app/api/cron/reconcile-flutterwave/route.ts` — added per-IP rate limit (`30 / 15 min` via `getClientIpKey`); `CRON_SECRET` Bearer auth validates `GET`.
- `src/app/api/auth/me/route.ts` — added per-IP rate limit (`60 / 15 min` via `getClientIpKey`); no body, so no Zod schema needed.
- `src/app/api/ocr/route.ts` — added per-user rate limit on `GET` (`60 / 15 min`) and Zod `ocrDimensionsSchema` for `width`/`height` form fields on `POST`.
- `tests/unit/f-01-api-rate-limits.test.ts` (new) — verifies `429` + `Retry-After` on all 5 routes (`auth/me`, `subscriptions` GET & POST, `ocr` GET, `webhooks/razorpay`, `cron/reconcile-flutterwave`).

## Commands and outputs
`pnpm verify` — **exit 0**:
- `pnpm build`, `pnpm typecheck`, `pnpm lint`, `pnpm format:check`, `pnpm check:pins`: all passed
- `pnpm test`: `25 passed (25)`, `72 passed (72)`
- `pnpm test:e2e`: `29 passed` (1 skipped, 0 failed)
- `pnpm secrets:scan`: `Secret scan passed: 0 findings.`
