// PRD F-11
import { getDb } from "@/lib/db";
import { logInfo } from "@/lib/logger";
import { addPlanDuration, getPlanById, isPlanId, type PlanId } from "./plans";
import {
  calculateProration,
  type CurrentSubscriptionState,
  type ProrationResult,
} from "./proration";

export interface SubscriptionSnapshot {
  planId: PlanId;
  status: string;
  currentPeriodStart: string;
  currentPeriodEnd: string | null;
  cancelAtPeriodEnd: boolean;
  canceledAt: string | null;
  scheduledPlanId: PlanId | null;
  creditBalanceSubunits: number;
}

function defaultState(now: Date): CurrentSubscriptionState {
  return {
    planId: "free",
    currentPeriodStart: now,
    currentPeriodEnd: null,
    cancelAtPeriodEnd: false,
    scheduledPlanId: null,
    creditBalanceSubunits: 0,
  };
}

function toSnapshot(row: {
  planId: string;
  status: string;
  currentPeriodStart: Date;
  currentPeriodEnd: Date | null;
  cancelAtPeriodEnd: boolean;
  canceledAt: Date | null;
  scheduledPlanId: string | null;
  creditBalanceSubunits: number;
}): SubscriptionSnapshot {
  return {
    planId: isPlanId(row.planId) ? row.planId : "free",
    status: row.status,
    currentPeriodStart: row.currentPeriodStart.toISOString(),
    currentPeriodEnd: row.currentPeriodEnd
      ? row.currentPeriodEnd.toISOString()
      : null,
    cancelAtPeriodEnd: row.cancelAtPeriodEnd,
    canceledAt: row.canceledAt ? row.canceledAt.toISOString() : null,
    scheduledPlanId:
      row.scheduledPlanId && isPlanId(row.scheduledPlanId)
        ? row.scheduledPlanId
        : null,
    creditBalanceSubunits: row.creditBalanceSubunits,
  };
}

async function applyExpiredRollover(
  userId: string,
  row: {
    planId: string;
    currentPeriodEnd: Date | null;
    cancelAtPeriodEnd: boolean;
    scheduledPlanId: string | null;
  },
  now: Date
) {
  if (!row.currentPeriodEnd || row.currentPeriodEnd > now) return null;
  if (row.cancelAtPeriodEnd) {
    return getDb().subscription.update({
      where: { userId },
      data: {
        planId: "free",
        status: "active",
        currentPeriodStart: now,
        currentPeriodEnd: null,
        cancelAtPeriodEnd: false,
        scheduledPlanId: null,
      },
    });
  }
  if (row.scheduledPlanId && isPlanId(row.scheduledPlanId)) {
    const nextPlan = getPlanById(row.scheduledPlanId);
    return getDb().subscription.update({
      where: { userId },
      data: {
        planId: nextPlan.id,
        status: "active",
        currentPeriodStart: now,
        currentPeriodEnd: addPlanDuration(now, nextPlan),
        scheduledPlanId: null,
      },
    });
  }
  return null;
}

export async function getSubscriptionState(
  userId: string,
  now = new Date()
): Promise<CurrentSubscriptionState> {
  const row = await getDb().subscription.findUnique({ where: { userId } });
  if (!row) return defaultState(now);

  const rolled = await applyExpiredRollover(userId, row, now);
  const active = rolled ?? row;
  return {
    planId: isPlanId(active.planId) ? active.planId : "free",
    currentPeriodStart: active.currentPeriodStart,
    currentPeriodEnd: active.currentPeriodEnd,
    cancelAtPeriodEnd: active.cancelAtPeriodEnd,
    scheduledPlanId:
      active.scheduledPlanId && isPlanId(active.scheduledPlanId)
        ? active.scheduledPlanId
        : null,
    creditBalanceSubunits: active.creditBalanceSubunits,
  };
}

export async function getSubscriptionSnapshot(
  userId: string,
  now = new Date()
): Promise<SubscriptionSnapshot> {
  const row = await getDb().subscription.findUnique({ where: { userId } });
  if (!row) {
    return {
      planId: "free",
      status: "active",
      currentPeriodStart: now.toISOString(),
      currentPeriodEnd: null,
      cancelAtPeriodEnd: false,
      canceledAt: null,
      scheduledPlanId: null,
      creditBalanceSubunits: 0,
    };
  }
  const rolled = await applyExpiredRollover(userId, row, now);
  return toSnapshot(rolled ?? row);
}

export async function previewSubscriptionChange(params: {
  userId: string;
  targetPlanId: PlanId;
  immediate?: boolean;
  now?: Date;
}): Promise<ProrationResult> {
  const now = params.now ?? new Date();
  const current = await getSubscriptionState(params.userId, now);
  return calculateProration({
    current,
    targetPlanId: params.targetPlanId,
    immediate: params.immediate,
    now,
  });
}

function buildSubscriptionMutation(
  activePlanId: PlanId,
  proration: ProrationResult,
  now: Date
) {
  return {
    planId: activePlanId,
    status: "active",
    currentPeriodStart: proration.nextPeriodStart,
    currentPeriodEnd: proration.nextPeriodEnd,
    cancelAtPeriodEnd: proration.cancelAtPeriodEnd,
    canceledAt: proration.action === "cancel" ? now : null,
    scheduledPlanId: proration.scheduledPlanId,
    creditBalanceSubunits: proration.newCreditBalanceSubunits,
  };
}

function logProrationApplied(proration: ProrationResult) {
  logInfo("subscription.proration.applied", {
    action: proration.action,
    fromPlanId: proration.fromPlanId,
    toPlanId: proration.toPlanId,
    amountDueSubunits: proration.amountDueSubunits,
    unusedCreditSubunits: proration.unusedCreditSubunits,
    newCreditBalanceSubunits: proration.newCreditBalanceSubunits,
    cancelAtPeriodEnd: proration.cancelAtPeriodEnd,
  });
}

export async function applySubscriptionChange(params: {
  userId: string;
  targetPlanId: PlanId;
  immediate?: boolean;
  now?: Date;
}): Promise<{
  subscription: SubscriptionSnapshot;
  proration: ProrationResult;
}> {
  const now = params.now ?? new Date();
  const current = await getSubscriptionState(params.userId, now);
  const proration = calculateProration({
    current,
    targetPlanId: params.targetPlanId,
    immediate: params.immediate,
    now,
  });

  const isDeferred =
    proration.action === "cancel" ||
    (proration.action === "downgrade" && !params.immediate);
  const fields = buildSubscriptionMutation(
    isDeferred ? current.planId : proration.toPlanId,
    proration,
    now
  );

  const saved = await getDb().subscription.upsert({
    where: { userId: params.userId },
    create: { userId: params.userId, ...fields },
    update: fields,
  });

  logProrationApplied(proration);
  return { subscription: toSnapshot(saved), proration };
}
