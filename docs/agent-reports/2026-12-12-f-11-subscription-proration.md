# Report: Subscription Plan Proration Engine & Lifecycle Service (F-11)

## Task and feature ID
- **Feature ID:** F-11 (PRD §3.2, §4.1 Security & Privacy, §5.3 OQ-03 & OQ-12)
- **Request:** Implement proration for subscription plans covering new subscriptions, upgrades, downgrades, and cancellations, and provide a full report.
- **Plan:** `docs/agent-reports/2026-12-12-f-11-subscription-proration-plan.md`

## Files changed
- `prisma/schema.prisma` — added `Subscription` model (1-to-1 with `User`, `onDelete: Cascade`) storing `planId`, `status`, `currentPeriodStart`, `currentPeriodEnd`, `cancelAtPeriodEnd`, `canceledAt`, `scheduledPlanId`, and `creditBalanceSubunits` (zero card fields). Pushed to local PostgreSQL (`prisma generate`, `prisma db push`).
- `src/lib/payments/plans.ts` (new) — authoritative server-side plan catalog (`free`: ₦0, `weekly`: ₦700 / 70,000 kobo for 7 days, `monthly`: ₦2,000 / 200,000 kobo for 30 days) and duration helpers.
- `src/lib/payments/proration.ts` (new) — deterministic integer-subunit proration engine (`calculateUnusedCredit`, `calculateProration`) covering all 4 user flows:
  1. **New subscription (`free` → paid):** Full plan price due now; fresh period starts immediately.
  2. **Upgrade (lower paid → higher paid):** Immediate switch with fresh period; credits exact unused time (`floor(currentPrice * remainingMs / totalMs)`) + any existing `creditBalanceSubunits`, reducing `amountDueSubunits`.
  3. **Downgrade (higher paid → lower paid):** Scheduled at `currentPeriodEnd` by default (`₦0` due now, keeps current paid access until period end); also supports `immediate: true` which switches immediately and stores unused credit in `creditBalanceSubunits`.
  4. **Cancellation (paid → `free`):** Per PRD §3.2 F-11, sets `cancelAtPeriodEnd = true`, clears `scheduledPlanId`, charges `₦0`, stops future billing, and keeps paid access until `currentPeriodEnd`.
- `src/lib/payments/subscriptions.ts` (new) — PostgreSQL subscription lifecycle service (`getSubscriptionState`, `getSubscriptionSnapshot`, `previewSubscriptionChange`, `applySubscriptionChange`) with automatic period-end rollover (applying scheduled downgrades or cancellations once `now >= currentPeriodEnd`) and privacy-safe logging via `src/lib/logger.ts`.
- `src/app/api/subscriptions/route.ts` (new) — session-authenticated, CSRF-protected `GET /api/subscriptions` (current subscription + catalog) and `POST /api/subscriptions` (`preview: true` for quote or `preview: false` to apply).
- `tests/unit/f-11-proration.test.ts` (new) — tests exact integer proration math for all 4 flows + full PostgreSQL lifecycle and period-end rollovers.
- `tests/unit/payment-storage.test.ts` — switched test event ID to base-36 (`Date.now().toString(36)`) to prevent 1-in-10 Luhn false positives on 13-digit timestamps.

## Commands and outputs
`pnpm verify` — **exit 0**:
- `pnpm build`: compiled cleanly (`✓ Compiled successfully`), `/api/subscriptions` generated as a dynamic server route
- `pnpm typecheck`: `tsc6 --noEmit` passed (0 errors)
- `pnpm lint`: `eslint .` passed (0 errors, 0 warnings)
- `pnpm format:check`: `All matched files use Prettier code style!`
- `pnpm check:pins`: `All dependencies in package.json are pinned to exact versions.`
- `pnpm test`: `22 passed (22)`, `67 passed (67)` (including `f-11-proration.test.ts`, `payment-storage.test.ts`, `privacy-payload.test.ts`)
- `pnpm test:e2e`: `29 passed` (1 skipped, 0 failed) across Mobile Chrome and Desktop Chrome
- `pnpm secrets:scan`: `Secret scan passed: 0 findings.`

## Done when checklist
- [x] **Pass** — New subscriptions charge full server-side plan price and start a fresh billing period (`tests/unit/f-11-proration.test.ts`)
- [x] **Pass** — Mid-cycle upgrades credit exact unused time + carryover balance in integer subunits (`tests/unit/f-11-proration.test.ts`)
- [x] **Pass** — Downgrades schedule for period end by default (retaining paid access) and support immediate proration with carryover credit (`tests/unit/f-11-proration.test.ts`)
- [x] **Pass** — Cancellations charge ₦0, stop renewals, retain paid access until `currentPeriodEnd`, and roll over to `free` after expiry per PRD §3.2 F-11 (`tests/unit/f-11-proration.test.ts`)
- [x] **Pass** — Zero card data stored (`tests/unit/payment-storage.test.ts`) and privacy-safe logging (`tests/unit/privacy-payload.test.ts`)
- [x] **Pass** — Full `pnpm verify` exited 0 with 0 secret findings

## Permissions requested
- Adding `Subscription` model to `prisma/schema.prisma`, payment proration code, and default Naira test prices — approved by Lavanya before editing.

## Open questions hit
- PRD §5.3 OQ-03 / OQ-12 (final live plan pricing) — test prices (`weekly: ₦700`, `monthly: ₦2,000`) are isolated in `src/lib/payments/plans.ts` for easy updates once finalized.

## Next piece
- Build the S10/S18 Plans & Cancel UI wired to `/api/subscriptions`, or build Piece 2 of Chat History (`/dashboard/history`).
