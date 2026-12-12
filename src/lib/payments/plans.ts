// PRD F-11, §5.3 OQ-03
export type PlanId = "free" | "weekly" | "monthly";

export interface SubscriptionPlan {
  id: PlanId;
  name: string;
  currency: "NGN";
  priceSubunits: number;
  durationDays: number;
  tierRank: number;
}

export const SUBSCRIPTION_PLANS: Record<PlanId, SubscriptionPlan> = {
  free: {
    id: "free",
    name: "Free",
    currency: "NGN",
    priceSubunits: 0,
    durationDays: 0,
    tierRank: 0,
  },
  weekly: {
    id: "weekly",
    name: "Weekly exam pass",
    currency: "NGN",
    priceSubunits: 70_000,
    durationDays: 7,
    tierRank: 1,
  },
  monthly: {
    id: "monthly",
    name: "Monthly plan",
    currency: "NGN",
    priceSubunits: 200_000,
    durationDays: 30,
    tierRank: 2,
  },
};

export const DAY_MS = 24 * 60 * 60 * 1000;

export function isPlanId(value: string): value is PlanId {
  return value === "free" || value === "weekly" || value === "monthly";
}

export function getPlanById(id: PlanId): SubscriptionPlan {
  return SUBSCRIPTION_PLANS[id];
}

export function addPlanDuration(
  start: Date,
  plan: SubscriptionPlan
): Date | null {
  if (plan.durationDays <= 0) return null;
  return new Date(start.getTime() + plan.durationDays * DAY_MS);
}
