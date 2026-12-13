import { beforeEach, describe, expect, it, vi } from "vitest";

const { cookiesGetMock, getSessionUserMock, checkRateLimitMock } = vi.hoisted(
  () => ({
    cookiesGetMock: vi.fn(),
    getSessionUserMock: vi.fn(),
    checkRateLimitMock: vi.fn(),
  })
);

vi.mock("next/headers", () => ({
  cookies: vi.fn(async () => ({ get: cookiesGetMock })),
}));
vi.mock("@/lib/auth", () => ({
  getSessionCookieName: () => "sabi_session",
  getSessionUser: getSessionUserMock,
}));
vi.mock("@/lib/rate-limit", () => ({
  FIFTEEN_MIN_MS: 900_000,
  checkRateLimit: checkRateLimitMock,
  buildRateLimitHeaders: () => ({
    "Retry-After": "60",
    "Cache-Control": "no-store",
  }),
}));

import { GET as meGet } from "@/app/api/auth/me/route";
import { GET as cronGet } from "@/app/api/cron/reconcile-flutterwave/route";
import { GET as ocrGet } from "@/app/api/ocr/route";
import { GET as subGet, POST as subPost } from "@/app/api/subscriptions/route";
import { POST as webhookPost } from "@/app/api/webhooks/razorpay/route";

describe("API rate-limit coverage across remaining routes", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    cookiesGetMock.mockReturnValue({ value: "valid-token" });
    getSessionUserMock.mockResolvedValue({
      id: "user-1",
      contact: "student@uni.ng",
      contactType: "email",
    });
    checkRateLimitMock.mockResolvedValue({
      ok: false,
      limit: 60,
      remaining: 0,
      retryAfterSeconds: 60,
      resetEpochSeconds: 9999999999,
    });
  });

  it("returns 429 with Retry-After on auth/me, subscriptions, ocr GET, razorpay webhook, and flutterwave cron", async () => {
    const meRes = await meGet(new Request("https://sabi.app/api/auth/me"));
    expect(meRes.status).toBe(429);
    expect(meRes.headers.get("Retry-After")).toBe("60");

    const subGetRes = await subGet();
    expect(subGetRes.status).toBe(429);

    const subPostRes = await subPost(
      new Request("https://sabi.app/api/subscriptions", {
        method: "POST",
        headers: {
          host: "sabi.app",
          origin: "https://sabi.app",
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ targetPlanId: "weekly" }),
      })
    );
    expect(subPostRes.status).toBe(429);

    const ocrGetRes = await ocrGet();
    expect(ocrGetRes.status).toBe(429);

    const webhookRes = await webhookPost(
      new Request("https://sabi.app/api/webhooks/razorpay", {
        method: "POST",
        body: "{}",
      })
    );
    expect(webhookRes.status).toBe(429);

    const cronRes = await cronGet(
      new Request("https://sabi.app/api/cron/reconcile-flutterwave")
    );
    expect(cronRes.status).toBe(429);
  });
});
