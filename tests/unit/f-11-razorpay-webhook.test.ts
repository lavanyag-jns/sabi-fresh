import crypto from "node:crypto";
import fs from "node:fs";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { POST as razorpayWebhookPost } from "@/app/api/webhooks/razorpay/route";
import { getDb } from "@/lib/db";
import { verifyRazorpayWebhookSignature } from "@/lib/payments/razorpay-webhook";

if (fs.existsSync(".env.local")) {
  process.loadEnvFile(".env.local");
}

const TEST_SECRET = "rzp_test_webhook_secret_32_chars_min";
const createdEventIds: string[] = [];

function signBody(body: string, secret = TEST_SECRET): string {
  return crypto.createHmac("sha256", secret).update(body, "utf8").digest("hex");
}

function makeWebhookRequest(
  payload: unknown,
  opts?: { signature?: string; eventId?: string; secret?: string }
) {
  const raw = JSON.stringify(payload);
  const sig = opts?.signature ?? signBody(raw, opts?.secret ?? TEST_SECRET);
  const headers: Record<string, string> = {
    "Content-Type": "application/json",
    "x-razorpay-signature": sig,
  };
  if (opts?.eventId) headers["x-razorpay-event-id"] = opts.eventId;
  return new Request("https://sabi.app/api/webhooks/razorpay", {
    method: "POST",
    headers,
    body: raw,
  });
}

describe("F-11 Razorpay webhook endpoint (POST /api/webhooks/razorpay)", () => {
  const env = process.env as Record<string, string | undefined>;
  const savedSecret = env.RAZORPAY_WEBHOOK_SECRET;

  beforeEach(() => {
    env.RAZORPAY_WEBHOOK_SECRET = TEST_SECRET;
  });

  afterEach(async () => {
    if (savedSecret === undefined) delete env.RAZORPAY_WEBHOOK_SECRET;
    else env.RAZORPAY_WEBHOOK_SECRET = savedSecret;

    if (createdEventIds.length > 0) {
      await getDb().paymentEvent.deleteMany({
        where: { eventId: { in: createdEventIds.splice(0) } },
      });
    }
  });

  it("verifies HMAC-SHA256 signatures strictly and rejects invalid or missing secrets", async () => {
    const body = '{"event":"payment.captured"}';
    expect(
      verifyRazorpayWebhookSignature(body, signBody(body), TEST_SECRET)
    ).toBe(true);
    expect(verifyRazorpayWebhookSignature(body, "bad-sig", TEST_SECRET)).toBe(
      false
    );
    expect(
      verifyRazorpayWebhookSignature(body, signBody(body, "wrong"), TEST_SECRET)
    ).toBe(false);

    delete env.RAZORPAY_WEBHOOK_SECRET;
    const unconf = await razorpayWebhookPost(
      makeWebhookRequest({ event: "payment.captured" })
    );
    expect(unconf.status).toBe(503);

    env.RAZORPAY_WEBHOOK_SECRET = TEST_SECRET;
    const badSig = await razorpayWebhookPost(
      makeWebhookRequest(
        { event: "payment.captured" },
        { signature: "0".repeat(64) }
      )
    );
    expect(badSig.status).toBe(400);
  });

  it("records captured and failed payment events idempotently without duplicating rows", async () => {
    const eventId = `evt_cap_${Date.now()}`;
    createdEventIds.push(eventId);
    const capturedPayload = {
      event: "payment.captured",
      payload: {
        payment: {
          entity: {
            id: "pay_test_001",
            order_id: "order_test_001",
            amount: 200000,
            currency: "NGN",
            status: "captured",
            notes: { userId: "user_test_1" },
          },
        },
      },
    };

    const first = await razorpayWebhookPost(
      makeWebhookRequest(capturedPayload, { eventId })
    );
    expect(first.status).toBe(200);
    expect(first.headers.get("Cache-Control")).toBe("no-store");
    expect(await first.json()).toEqual({
      received: true,
      duplicate: false,
      eventId,
      status: "captured",
    });

    const dup = await razorpayWebhookPost(
      makeWebhookRequest(capturedPayload, { eventId })
    );
    expect(dup.status).toBe(200);
    expect(await dup.json()).toEqual({
      received: true,
      duplicate: true,
      eventId,
      status: "captured",
    });

    const count = await getDb().paymentEvent.count({ where: { eventId } });
    expect(count).toBe(1);

    const failId = `evt_fail_${Date.now()}`;
    createdEventIds.push(failId);
    const failedRes = await razorpayWebhookPost(
      makeWebhookRequest(
        {
          event: "payment.failed",
          payload: {
            payment: {
              entity: {
                id: "pay_test_002",
                order_id: "order_test_002",
                amount: 200000,
                currency: "NGN",
                status: "failed",
              },
            },
          },
        },
        { eventId: failId }
      )
    );
    expect(failedRes.status).toBe(200);
    expect(await failedRes.json()).toMatchObject({
      received: true,
      duplicate: false,
      status: "failed",
    });
  });
});
