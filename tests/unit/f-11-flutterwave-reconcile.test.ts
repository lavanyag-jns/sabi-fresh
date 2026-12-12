import fs from "node:fs";
import path from "node:path";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { GET as reconcileCronGet } from "@/app/api/cron/reconcile-flutterwave/route";
import { getDb } from "@/lib/db";
import { setLogSinkForTest, type LogRecord } from "@/lib/logger";

if (fs.existsSync(".env.local")) {
  process.loadEnvFile(".env.local");
}

const TEST_CRON_SECRET = "cron_secret_test_value_32_chars";
const TEST_FLW_KEY = "FLWSECK_TEST-fake-key-12345";

describe("F-11 48-hour Flutterwave payment reconciliation cron", () => {
  const env = process.env as Record<string, string | undefined>;
  const savedCron = env.CRON_SECRET;
  const savedFlw = env.FLUTTERWAVE_SECRET_KEY;
  const createdEventIds: string[] = [];
  const capturedLogs: LogRecord[] = [];

  beforeEach(() => {
    env.CRON_SECRET = TEST_CRON_SECRET;
    env.FLUTTERWAVE_SECRET_KEY = TEST_FLW_KEY;
    capturedLogs.length = 0;
    setLogSinkForTest((rec) => capturedLogs.push(rec));
  });

  afterEach(async () => {
    setLogSinkForTest(null);
    vi.restoreAllMocks();
    if (savedCron === undefined) delete env.CRON_SECRET;
    else env.CRON_SECRET = savedCron;
    if (savedFlw === undefined) delete env.FLUTTERWAVE_SECRET_KEY;
    else env.FLUTTERWAVE_SECRET_KEY = savedFlw;

    if (createdEventIds.length > 0) {
      await getDb().paymentEvent.deleteMany({
        where: { eventId: { in: createdEventIds.splice(0) } },
      });
    }
  });

  it("registers a 48-hour schedule in vercel.json and enforces CRON_SECRET auth", async () => {
    const raw = fs.readFileSync(
      path.join(process.cwd(), "vercel.json"),
      "utf8"
    );
    const config = JSON.parse(raw) as {
      crons: Array<{ path: string; schedule: string }>;
    };
    expect(config.crons).toContainEqual({
      path: "/api/cron/reconcile-flutterwave",
      schedule: "0 0 */2 * *",
    });

    delete env.CRON_SECRET;
    const unconf = await reconcileCronGet(
      new Request("https://sabi.app/api/cron/reconcile-flutterwave")
    );
    expect(unconf.status).toBe(503);

    env.CRON_SECRET = TEST_CRON_SECRET;
    const unauth = await reconcileCronGet(
      new Request("https://sabi.app/api/cron/reconcile-flutterwave", {
        headers: { Authorization: "Bearer wrong-secret" },
      })
    );
    expect(unauth.status).toBe(401);
  });

  it("inserts missing transactions, fixes wrong statuses, and logs every fix", async () => {
    const suffix = String(Date.now());
    const wrongEventId = `flw_existing_wrong_${suffix}`;
    const okEventId = `flw_existing_ok_${suffix}`;
    const missingPayId = `9001${suffix.slice(-6)}`;
    const wrongPayId = `9002${suffix.slice(-6)}`;
    const okPayId = `9003${suffix.slice(-6)}`;
    createdEventIds.push(
      wrongEventId,
      okEventId,
      `flw_reconcile_${missingPayId}`
    );

    const db = getDb();
    await db.paymentEvent.createMany({
      data: [
        {
          provider: "flutterwave",
          eventId: wrongEventId,
          eventType: "charge.completed",
          orderId: `tx_wrong_${suffix}`,
          paymentId: wrongPayId,
          amountSubunits: 200000,
          currency: "NGN",
          status: "pending",
        },
        {
          provider: "flutterwave",
          eventId: okEventId,
          eventType: "charge.completed",
          orderId: `tx_ok_${suffix}`,
          paymentId: okPayId,
          amountSubunits: 200000,
          currency: "NGN",
          status: "successful",
        },
      ],
    });

    vi.spyOn(globalThis, "fetch").mockResolvedValueOnce(
      new Response(
        JSON.stringify({
          status: "success",
          meta: { page_info: { current_page: 1, total_pages: 1 } },
          data: [
            {
              id: Number(missingPayId),
              tx_ref: `tx_missing_${suffix}`,
              amount: 2000,
              currency: "NGN",
              status: "successful",
            },
            {
              id: Number(wrongPayId),
              tx_ref: `tx_wrong_${suffix}`,
              amount: 2000,
              currency: "NGN",
              status: "successful",
            },
            {
              id: Number(okPayId),
              tx_ref: `tx_ok_${suffix}`,
              amount: 2000,
              currency: "NGN",
              status: "successful",
            },
          ],
        }),
        { status: 200, headers: { "Content-Type": "application/json" } }
      )
    );

    const res = await reconcileCronGet(
      new Request("https://sabi.app/api/cron/reconcile-flutterwave", {
        headers: { Authorization: `Bearer ${TEST_CRON_SECRET}` },
      })
    );
    expect(res.status).toBe(200);
    const body = (await res.json()) as {
      ok: boolean;
      checked: number;
      inserted: number;
      updated: number;
      unchanged: number;
      fixes: Array<{ action: string; paymentId: string; newStatus: string }>;
    };
    expect(body).toMatchObject({
      ok: true,
      checked: 3,
      inserted: 1,
      updated: 1,
      unchanged: 1,
    });
    expect(body.fixes).toHaveLength(2);

    const fixedRow = await db.paymentEvent.findUnique({
      where: { eventId: wrongEventId },
    });
    expect(fixedRow?.status).toBe("successful");

    const insertedRow = await db.paymentEvent.findUnique({
      where: { eventId: `flw_reconcile_${missingPayId}` },
    });
    expect(insertedRow).toMatchObject({
      provider: "flutterwave",
      orderId: `tx_missing_${suffix}`,
      amountSubunits: 200000,
      status: "successful",
    });

    const fixLogs = capturedLogs.filter(
      (l) => l.event === "payment.reconcile.fix"
    );
    expect(fixLogs).toHaveLength(2);
    expect(
      capturedLogs.some((l) => l.event === "payment.reconcile.complete")
    ).toBe(true);
  });
});
