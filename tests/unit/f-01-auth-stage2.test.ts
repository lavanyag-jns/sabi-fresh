import fs from "node:fs";
import { afterAll, beforeEach, describe, expect, it } from "vitest";
import { POST as loginPost } from "@/app/api/auth/login/route";
import { POST as sendCodePost } from "@/app/api/auth/send-code/route";
import { POST as signupPost } from "@/app/api/auth/signup/route";
import { getDb } from "@/lib/db";
import { checkRateLimit } from "@/lib/rate-limit";

if (fs.existsSync(".env.local")) {
  process.loadEnvFile(".env.local");
}

const EXISTING_EMAIL = "f01-s2-existing@example.invalid";
const UNKNOWN_EMAIL = "f01-s2-unknown@example.invalid";
const DELIVERY_EMAIL = "f01-s2-delivery@example.invalid";
const DELIVERY_PHONE = "+2348099990001";
const TEST_BUCKET = "f01-s2-bucket";

describe("F-01 Stage 2: rate limiting, anti-enumeration, and delivery safety", () => {
  beforeEach(async () => {
    const db = getDb();
    await db.rateLimitEvent.deleteMany({
      where: {
        OR: [
          { bucketKey: TEST_BUCKET },
          { bucketKey: { contains: "anon:" } },
          { bucketKey: { contains: "f01-s2-" } },
          { bucketKey: { contains: DELIVERY_PHONE } },
        ],
      },
    });
  });

  afterAll(async () => {
    const db = getDb();
    const contacts = [
      EXISTING_EMAIL,
      UNKNOWN_EMAIL,
      DELIVERY_EMAIL,
      DELIVERY_PHONE,
    ];
    await db.user.deleteMany({ where: { contact: { in: contacts } } });
    await db.otpCode.deleteMany({ where: { contact: { in: contacts } } });
    await db.rateLimitEvent.deleteMany({
      where: {
        OR: [
          { bucketKey: TEST_BUCKET },
          { bucketKey: { contains: "f01-s2-" } },
        ],
      },
    });
  });

  it("enforces sliding-window rate limits with Retry-After seconds", async () => {
    const t0 = new Date(1_700_000_000_000);
    expect((await checkRateLimit(TEST_BUCKET, 2, 60_000, t0)).ok).toBe(true);
    expect(
      (
        await checkRateLimit(
          TEST_BUCKET,
          2,
          60_000,
          new Date(t0.getTime() + 1000)
        )
      ).ok
    ).toBe(true);
    const blocked = await checkRateLimit(
      TEST_BUCKET,
      2,
      60_000,
      new Date(t0.getTime() + 2000)
    );
    expect(blocked.ok).toBe(false);
    expect(blocked.retryAfterSeconds).toBeGreaterThan(0);
    expect(
      (
        await checkRateLimit(
          TEST_BUCKET,
          2,
          60_000,
          new Date(t0.getTime() + 61_000)
        )
      ).ok
    ).toBe(true);
  });

  it("prevents unauthenticated account enumeration on login and signup", async () => {
    const db = getDb();
    await db.user.deleteMany({
      where: { contact: { in: [EXISTING_EMAIL, UNKNOWN_EMAIL] } },
    });
    await db.otpCode.deleteMany({
      where: { contact: { in: [EXISTING_EMAIL, UNKNOWN_EMAIL] } },
    });
    await db.user.create({
      data: {
        contact: EXISTING_EMAIL,
        contactType: "email",
        isAdultConfirmed: true,
        termsAcceptedAt: new Date(),
      },
    });

    const loginUnknown = await loginPost(
      new Request("http://localhost/api/auth/login", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-forwarded-for": "198.51.100.1",
        },
        body: JSON.stringify({ contact: UNKNOWN_EMAIL, code: "123456" }),
      })
    );
    expect(loginUnknown.status).toBe(400);

    const signupExisting = await signupPost(
      new Request("http://localhost/api/auth/signup", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-forwarded-for": "198.51.100.2",
        },
        body: JSON.stringify({
          contact: EXISTING_EMAIL,
          code: "123456",
          isAdult: true,
          acceptedTerms: true,
        }),
      })
    );
    expect(signupExisting.status).toBe(400);
  });

  it("returns 503 in production when SMS or SMTP delivery is unavailable", async () => {
    const db = getDb();
    await db.otpCode.deleteMany({
      where: { contact: { in: [DELIVERY_EMAIL, DELIVERY_PHONE] } },
    });
    const env = process.env as Record<string, string | undefined>;
    const prevNodeEnv = env.NODE_ENV;
    const prevSmtpHost = env.SMTP_HOST;
    try {
      env.NODE_ENV = "production";
      delete env.SMTP_HOST;

      const phoneRes = await sendCodePost(
        new Request("http://localhost/api/auth/send-code", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            "x-forwarded-for": "198.51.100.3",
          },
          body: JSON.stringify({ contact: DELIVERY_PHONE }),
        })
      );
      expect(phoneRes.status).toBe(503);

      const emailRes = await sendCodePost(
        new Request("http://localhost/api/auth/send-code", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            "x-forwarded-for": "198.51.100.4",
          },
          body: JSON.stringify({ contact: DELIVERY_EMAIL }),
        })
      );
      expect(emailRes.status).toBe(503);
    } finally {
      env.NODE_ENV = prevNodeEnv;
      if (prevSmtpHost !== undefined) env.SMTP_HOST = prevSmtpHost;
    }
  });
});
