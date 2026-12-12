import fs from "node:fs";
import { afterEach, describe, expect, it } from "vitest";
import { getDb } from "@/lib/db";
import { setLogSinkForTest } from "@/lib/logger";
import { DAY_MS } from "@/lib/payments/plans";
import { calculateProration } from "@/lib/payments/proration";
import {
  applySubscriptionChange,
  getSubscriptionSnapshot,
} from "@/lib/payments/subscriptions";

if (fs.existsSync(".env.local")) {
  process.loadEnvFile(".env.local");
}

const createdUserIds: string[] = [];

async function makeUser(tag: string) {
  const user = await getDb().user.create({
    data: {
      contact: `f11-pro-${tag}-${Date.now()}-${Math.random().toString(36).slice(2)}@uni.ng`,
      contactType: "email",
      isAdultConfirmed: true,
      termsAcceptedAt: new Date(),
    },
  });
  createdUserIds.push(user.id);
  return user;
}

describe("F-11 Subscription proration engine and PostgreSQL lifecycle", () => {
  afterEach(async () => {
    setLogSinkForTest(null);
    if (createdUserIds.length > 0) {
      await getDb().user.deleteMany({
        where: { id: { in: createdUserIds.splice(0) } },
      });
    }
  });

  it("calculates exact integer proration for subscribe, upgrade, downgrade, and cancel", () => {
    const start = new Date("2026-12-01T00:00:00.000Z");

    // 1. New subscription: free -> weekly (70,000 kobo)
    const sub = calculateProration({
      current: {
        planId: "free",
        currentPeriodStart: start,
        currentPeriodEnd: null,
        cancelAtPeriodEnd: false,
        scheduledPlanId: null,
        creditBalanceSubunits: 0,
      },
      targetPlanId: "weekly",
      now: start,
    });
    expect(sub).toMatchObject({
      action: "subscribe",
      amountDueSubunits: 70_000,
      unusedCreditSubunits: 0,
      newCreditBalanceSubunits: 0,
    });

    // 2. Upgrade mid-cycle: weekly -> monthly at 50% elapsed (3.5 days left -> 35,000 credit)
    const midWeek = new Date(start.getTime() + 3.5 * DAY_MS);
    const upg = calculateProration({
      current: {
        planId: "weekly",
        currentPeriodStart: start,
        currentPeriodEnd: new Date(start.getTime() + 7 * DAY_MS),
        cancelAtPeriodEnd: false,
        scheduledPlanId: null,
        creditBalanceSubunits: 0,
      },
      targetPlanId: "monthly",
      now: midWeek,
    });
    expect(upg).toMatchObject({
      action: "upgrade",
      unusedCreditSubunits: 35_000,
      grossChargeSubunits: 200_000,
      amountDueSubunits: 165_000,
      newCreditBalanceSubunits: 0,
    });

    // 3a. Scheduled downgrade: monthly -> weekly (default: 0 due now, scheduled at period end)
    const midMonth = new Date(start.getTime() + 15 * DAY_MS);
    const schedDown = calculateProration({
      current: {
        planId: "monthly",
        currentPeriodStart: start,
        currentPeriodEnd: new Date(start.getTime() + 30 * DAY_MS),
        cancelAtPeriodEnd: false,
        scheduledPlanId: null,
        creditBalanceSubunits: 0,
      },
      targetPlanId: "weekly",
      now: midMonth,
    });
    expect(schedDown).toMatchObject({
      action: "downgrade",
      amountDueSubunits: 0,
      scheduledPlanId: "weekly",
    });

    // 3b. Immediate downgrade: monthly -> weekly at 50% elapsed (100,000 credit - 70,000 = 30,000 balance)
    const immDown = calculateProration({
      current: {
        planId: "monthly",
        currentPeriodStart: start,
        currentPeriodEnd: new Date(start.getTime() + 30 * DAY_MS),
        cancelAtPeriodEnd: false,
        scheduledPlanId: null,
        creditBalanceSubunits: 0,
      },
      targetPlanId: "weekly",
      immediate: true,
      now: midMonth,
    });
    expect(immDown).toMatchObject({
      action: "downgrade",
      unusedCreditSubunits: 100_000,
      amountDueSubunits: 0,
      newCreditBalanceSubunits: 30_000,
    });

    // 4. Cancellation: monthly -> free (0 due, keeps access until period end)
    const cancel = calculateProration({
      current: {
        planId: "monthly",
        currentPeriodStart: start,
        currentPeriodEnd: new Date(start.getTime() + 30 * DAY_MS),
        cancelAtPeriodEnd: false,
        scheduledPlanId: "weekly",
        creditBalanceSubunits: 0,
      },
      targetPlanId: "free",
      now: midMonth,
    });
    expect(cancel).toMatchObject({
      action: "cancel",
      amountDueSubunits: 0,
      cancelAtPeriodEnd: true,
      scheduledPlanId: null,
    });
  });

  it("persists subscribe, upgrade, scheduled downgrade, cancel, and period-end rollovers in PostgreSQL", async () => {
    setLogSinkForTest(() => undefined);
    const user = await makeUser("lifecycle");
    const t0 = new Date("2026-12-01T00:00:00.000Z");

    // New subscription
    const s1 = await applySubscriptionChange({
      userId: user.id,
      targetPlanId: "weekly",
      now: t0,
    });
    expect(s1.subscription.planId).toBe("weekly");
    expect(s1.proration.amountDueSubunits).toBe(70_000);

    // Upgrade halfway through week
    const t1 = new Date(t0.getTime() + 3.5 * DAY_MS);
    const s2 = await applySubscriptionChange({
      userId: user.id,
      targetPlanId: "monthly",
      now: t1,
    });
    expect(s2.subscription.planId).toBe("monthly");
    expect(s2.proration.amountDueSubunits).toBe(165_000);

    // Scheduled downgrade to weekly
    const t2 = new Date(t1.getTime() + 10 * DAY_MS);
    const s3 = await applySubscriptionChange({
      userId: user.id,
      targetPlanId: "weekly",
      now: t2,
    });
    expect(s3.subscription.planId).toBe("monthly");
    expect(s3.subscription.scheduledPlanId).toBe("weekly");

    // Period ends -> automatically rolls over to weekly
    const afterMonth = new Date(t1.getTime() + 31 * DAY_MS);
    const rolledToWeekly = await getSubscriptionSnapshot(user.id, afterMonth);
    expect(rolledToWeekly.planId).toBe("weekly");
    expect(rolledToWeekly.scheduledPlanId).toBeNull();

    // Cancel during weekly -> keeps weekly access until period end
    const midNewWeek = new Date(afterMonth.getTime() + 2 * DAY_MS);
    const canceled = await applySubscriptionChange({
      userId: user.id,
      targetPlanId: "free",
      now: midNewWeek,
    });
    expect(canceled.subscription.planId).toBe("weekly");
    expect(canceled.subscription.cancelAtPeriodEnd).toBe(true);

    // After weekly period ends -> transitions to free
    const afterWeek = new Date(afterMonth.getTime() + 8 * DAY_MS);
    const nowFree = await getSubscriptionSnapshot(user.id, afterWeek);
    expect(nowFree.planId).toBe("free");
    expect(nowFree.cancelAtPeriodEnd).toBe(false);
  });
});
