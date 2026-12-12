# Plan: Subscription Plan Proration Engine & Lifecycle Service (F-11)

- **Feature ID:** F-11 (PRD §3.2, §4.1 Security, §5.3 OQ-03 & OQ-12)
- **Goal:** Implement deterministic, integer-subunit proration and subscription lifecycle management covering all 4 user flows: new subscription, upgrade, downgrade, and cancellation.
- **Permissions requested (AGENTS.md Layer 4 items 2 & 5 — waiting for Lavanya's approval):**
  1. **Payment code & Database schema change (`prisma/schema.prisma`):** Add a `Subscription` model linked to `User` (`onDelete: Cascade`) storing `planId`, `status`, `currentPeriodStart`, `currentPeriodEnd`, `cancelAtPeriodEnd`, `canceledAt`, `scheduledPlanId`, `creditBalanceSubunits` (zero card fields) and push to local PostgreSQL.
  2. **Plan catalog prices (`OQ-03` / `OQ-12`):** Confirm default Naira test prices (`free`: ₦0, `weekly`: ₦700 / 7 days, `monthly`: ₦2,000 / 30 days) or provide preferred prices.
- **Proration & lifecycle rules (integer kobo arithmetic, zero float drift):**
  1. **New subscription (`free` -> paid):** Full plan price due immediately (`amountDueSubunits = plan.priceSubunits`), new period starts at `now` for `durationDays`.
  2. **Upgrade (lower paid -> higher paid):** Immediate switch with fresh period; unused time on current plan is credited proportionally (`floor(currentPrice * remainingMs / totalMs)`), reducing `amountDueSubunits` (and applying any existing `creditBalanceSubunits`).
  3. **Downgrade (higher paid -> lower paid):** Scheduled for `currentPeriodEnd` by default (`amountDueSubunits = 0`, keeps current paid access until period end); also supports `immediate: true` proration crediting unused value to `creditBalanceSubunits`.
  4. **Cancellation (paid -> `free`):** Per PRD §3.2 F-11, sets `cancelAtPeriodEnd = true`, `canceledAt = now`, clears `scheduledPlanId`, charges `0`, and preserves paid access until `currentPeriodEnd`.
- **Files to create/update (after approval):**
  1. `prisma/schema.prisma` — add `Subscription` model + `subscription Subscription?` on `User`.
  2. `src/lib/payments/plans.ts` — authoritative server-side plan catalog (`free`, `weekly`, `monthly`) and helpers.
  3. `src/lib/payments/proration.ts` — pure deterministic proration calculator (`calculateProration`) for subscribe, upgrade, downgrade, cancel, and period-end rollover.
  4. `src/lib/payments/subscriptions.ts` — PostgreSQL subscription service (`subscribeToPlan`, `upgradePlan`, `downgradePlan`, `cancelSubscription`, `getActiveSubscription`) with privacy-safe logging via `src/lib/logger.ts`.
  5. `src/app/api/subscriptions/route.ts` — authenticated, CSRF-protected `GET` (current subscription + preview) and `POST` (`subscribe` / `upgrade` / `downgrade` / `cancel`) endpoint returning proration breakdown.
  6. `tests/unit/f-11-proration.test.ts` — comprehensive unit + PostgreSQL tests covering all 4 flows, boundary timestamps (0%, 50%, 100% elapsed), carryover credits, and cancel-at-period-end access retention.
- **Applicable "Done when" lines (PRD §3.2 F-11):**
  - Cancellation stops future charges and keeps paid access until the end of the paid period.
  - All pricing and proration calculations happen strictly on the server with zero card storage.
- **Paid calls needed:** None (all calculations and DB tests run locally).
