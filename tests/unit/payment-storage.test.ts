// PRD §4.1 Security: Sabi stores no card numbers.
import crypto from "node:crypto";
import fs from "node:fs";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { POST as razorpayWebhookPost } from "@/app/api/webhooks/razorpay/route";
import { getDb } from "@/lib/db";

if (fs.existsSync(".env.local")) {
  process.loadEnvFile(".env.local");
}

const TEST_SECRET = "rzp_test_storage_secret_32_chars";
// Published Razorpay/Visa test-mode card number (never a real card)
const PUBLISHED_TEST_CARD = "4111111111111111";

function passesLuhn(digits: string): boolean {
  let sum = 0;
  let shouldDouble = false;
  for (let i = digits.length - 1; i >= 0; i -= 1) {
    let digit = Number(digits[i]);
    if (shouldDouble) {
      digit *= 2;
      if (digit > 9) digit -= 9;
    }
    sum += digit;
    shouldDouble = !shouldDouble;
  }
  return sum % 10 === 0;
}

function containsCardNumber(value: unknown): boolean {
  const str = String(value ?? "");
  const runs = str.match(/\d{13,19}/g) ?? [];
  return runs.some(passesLuhn);
}

describe("PRD §4.1 Security: payment-storage (no card numbers stored)", () => {
  const env = process.env as Record<string, string | undefined>;
  const savedSecret = env.RAZORPAY_WEBHOOK_SECRET;
  const eventIds: string[] = [];

  beforeEach(() => {
    env.RAZORPAY_WEBHOOK_SECRET = TEST_SECRET;
  });

  afterEach(async () => {
    if (savedSecret === undefined) delete env.RAZORPAY_WEBHOOK_SECRET;
    else env.RAZORPAY_WEBHOOK_SECRET = savedSecret;

    if (eventIds.length > 0) {
      await getDb().paymentEvent.deleteMany({
        where: { eventId: { in: eventIds.splice(0) } },
      });
    }
  });

  it("never persists any 13-to-19-digit Luhn-valid card number in any saved field", async () => {
    expect(passesLuhn(PUBLISHED_TEST_CARD)).toBe(true);

    const eventId = `evt_luhn_${Date.now().toString(36)}`;
    eventIds.push(eventId);

    const payload = {
      event: "payment.captured",
      payload: {
        payment: {
          entity: {
            id: "pay_test_luhn_1",
            order_id: "order_test_luhn_1",
            amount: 200000,
            currency: "NGN",
            status: "captured",
            card: {
              number: PUBLISHED_TEST_CARD,
              last4: "1111",
              network: "Visa",
            },
            notes: { userId: "user_luhn_1" },
          },
        },
      },
    };

    const raw = JSON.stringify(payload);
    const sig = crypto
      .createHmac("sha256", TEST_SECRET)
      .update(raw, "utf8")
      .digest("hex");

    const res = await razorpayWebhookPost(
      new Request("https://sabi.app/api/webhooks/razorpay", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-razorpay-signature": sig,
          "x-razorpay-event-id": eventId,
        },
        body: raw,
      })
    );
    expect(res.status).toBe(200);

    const saved = await getDb().paymentEvent.findUnique({
      where: { eventId },
    });
    expect(saved).not.toBeNull();
    for (const fieldValue of Object.values(saved!)) {
      expect(containsCardNumber(fieldValue)).toBe(false);
    }
  });
});
