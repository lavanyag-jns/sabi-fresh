// PRD F-11
import {
  addPlanDuration,
  getPlanById,
  type PlanId,
  type SubscriptionPlan,
} from "./plans";

export type SubscriptionAction =
  "subscribe" | "upgrade" | "downgrade" | "cancel";

export interface CurrentSubscriptionState {
  planId: PlanId;
  currentPeriodStart: Date;
  currentPeriodEnd: Date | null;
  cancelAtPeriodEnd: boolean;
  scheduledPlanId: PlanId | null;
  creditBalanceSubunits: number;
}

export interface ProrationInput {
  current: CurrentSubscriptionState;
  targetPlanId: PlanId;
  immediate?: boolean;
  now?: Date;
}

export interface ProrationResult {
  action: SubscriptionAction;
  effectiveAt: Date;
  fromPlanId: PlanId;
  toPlanId: PlanId;
  currency: "NGN";
  unusedCreditSubunits: number;
  existingCreditAppliedSubunits: number;
  grossChargeSubunits: number;
  amountDueSubunits: number;
  newCreditBalanceSubunits: number;
  nextPeriodStart: Date;
  nextPeriodEnd: Date | null;
  cancelAtPeriodEnd: boolean;
  scheduledPlanId: PlanId | null;
}

export function calculateUnusedCredit(
  plan: SubscriptionPlan,
  periodStart: Date,
  periodEnd: Date | null,
  now: Date
): number {
  if (plan.priceSubunits <= 0 || !periodEnd) return 0;
  const totalMs = periodEnd.getTime() - periodStart.getTime();
  if (totalMs <= 0) return 0;
  const remainingMs = Math.max(0, periodEnd.getTime() - now.getTime());
  if (remainingMs <= 0) return 0;
  const clamped = Math.min(remainingMs, totalMs);
  return Math.floor((plan.priceSubunits * clamped) / totalMs);
}

function buildCancelProration(
  current: CurrentSubscriptionState,
  now: Date
): ProrationResult {
  const effectiveAt =
    current.currentPeriodEnd && current.currentPeriodEnd > now
      ? current.currentPeriodEnd
      : now;
  return {
    action: "cancel",
    effectiveAt,
    fromPlanId: current.planId,
    toPlanId: "free",
    currency: "NGN",
    unusedCreditSubunits: 0,
    existingCreditAppliedSubunits: 0,
    grossChargeSubunits: 0,
    amountDueSubunits: 0,
    newCreditBalanceSubunits: current.creditBalanceSubunits,
    nextPeriodStart: current.currentPeriodStart,
    nextPeriodEnd: current.currentPeriodEnd,
    cancelAtPeriodEnd: current.planId !== "free",
    scheduledPlanId: null,
  };
}

function buildImmediateSwitchProration(
  action: "subscribe" | "upgrade" | "downgrade",
  current: CurrentSubscriptionState,
  target: SubscriptionPlan,
  now: Date
): ProrationResult {
  const currentPlan = getPlanById(current.planId);
  const unusedCredit =
    action === "subscribe"
      ? 0
      : calculateUnusedCredit(
          currentPlan,
          current.currentPeriodStart,
          current.currentPeriodEnd,
          now
        );
  const totalCredit = unusedCredit + current.creditBalanceSubunits;
  const creditUsed = Math.min(totalCredit, target.priceSubunits);
  const existingApplied = Math.max(0, creditUsed - unusedCredit);
  const amountDue = target.priceSubunits - creditUsed;
  const remainingBalance = totalCredit - creditUsed;

  return {
    action,
    effectiveAt: now,
    fromPlanId: current.planId,
    toPlanId: target.id,
    currency: "NGN",
    unusedCreditSubunits: unusedCredit,
    existingCreditAppliedSubunits: existingApplied,
    grossChargeSubunits: target.priceSubunits,
    amountDueSubunits: amountDue,
    newCreditBalanceSubunits: remainingBalance,
    nextPeriodStart: now,
    nextPeriodEnd: addPlanDuration(now, target),
    cancelAtPeriodEnd: false,
    scheduledPlanId: null,
  };
}

function buildScheduledDowngradeProration(
  current: CurrentSubscriptionState,
  target: SubscriptionPlan,
  now: Date
): ProrationResult {
  const effectiveAt =
    current.currentPeriodEnd && current.currentPeriodEnd > now
      ? current.currentPeriodEnd
      : now;
  return {
    action: "downgrade",
    effectiveAt,
    fromPlanId: current.planId,
    toPlanId: target.id,
    currency: "NGN",
    unusedCreditSubunits: 0,
    existingCreditAppliedSubunits: 0,
    grossChargeSubunits: 0,
    amountDueSubunits: 0,
    newCreditBalanceSubunits: current.creditBalanceSubunits,
    nextPeriodStart: current.currentPeriodStart,
    nextPeriodEnd: current.currentPeriodEnd,
    cancelAtPeriodEnd: false,
    scheduledPlanId: target.id,
  };
}

export function calculateProration(input: ProrationInput): ProrationResult {
  const now = input.now ?? new Date();
  const currentPlan = getPlanById(input.current.planId);
  const targetPlan = getPlanById(input.targetPlanId);

  if (targetPlan.id === "free") {
    return buildCancelProration(input.current, now);
  }
  if (currentPlan.id === "free") {
    return buildImmediateSwitchProration(
      "subscribe",
      input.current,
      targetPlan,
      now
    );
  }
  if (targetPlan.tierRank > currentPlan.tierRank) {
    return buildImmediateSwitchProration(
      "upgrade",
      input.current,
      targetPlan,
      now
    );
  }
  if (targetPlan.tierRank < currentPlan.tierRank) {
    return input.immediate
      ? buildImmediateSwitchProration(
          "downgrade",
          input.current,
          targetPlan,
          now
        )
      : buildScheduledDowngradeProration(input.current, targetPlan, now);
  }
  return buildImmediateSwitchProration(
    "subscribe",
    input.current,
    targetPlan,
    now
  );
}
