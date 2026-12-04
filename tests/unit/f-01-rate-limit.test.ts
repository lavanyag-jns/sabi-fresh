import fs from "node:fs";
import { afterAll, beforeEach, describe, expect, it } from "vitest";
import { POST as loginPost } from "@/app/api/auth/login/route";
import { POST as sendCodePost } from "@/app/api/auth/send-code/route";
import { getClientIpKey, normalizeIp } from "@/lib/client-ip";
import { getDb } from "@/lib/db";
import {
  AUTH_RATE_RULES,
  buildRateLimitHeaders,
  checkRateLimit,
  cleanupExpiredRateLimits,
  enforceAuthContactRateLimit,
  enforceAuthIpRateLimit,
  GLOBAL_AUTH_IP_LIMIT,
} from "@/lib/rate-limit";

if (fs.existsSync(".env.local")) {
  process.loadEnvFile(".env.local");
}

const TEST_IPS = [
  "203.0.113.10",
  "203.0.113.11",
  "203.0.113.12",
  "203.0.113.13",
  "203.0.113.14",
];

function makeVercelReq(ip: string, path = "/api/auth/login") {
  return new Request(`https://sabi.app${path}`, {
    method: "POST",
    headers: {
      host: "sabi.app",
      origin: "https://sabi.app",
      "x-vercel-forwarded-for": ip,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ contact: "bad" }),
  });
}

describe("F-01 PostgreSQL IP rate limiting & header security", () => {
  const env = process.env as Record<string, string | undefined>;
  const prevVercel = env.VERCEL;
  const prevTrust = env.TRUST_PROXY_HEADERS;

  beforeEach(async () => {
    env.VERCEL = "1";
    delete env.TRUST_PROXY_HEADERS;
    const db = getDb();
    await db.rateLimitEvent.deleteMany({
      where: {
        OR: [
          ...TEST_IPS.map((ip) => ({ bucketKey: { contains: ip } })),
          { bucketKey: { startsWith: "rl-test-" } },
          { bucketKey: { contains: "shared-ip-user" } },
        ],
      },
    });
  });

  afterAll(async () => {
    env.VERCEL = prevVercel;
    env.TRUST_PROXY_HEADERS = prevTrust;
    const db = getDb();
    await db.rateLimitEvent.deleteMany({
      where: {
        OR: [
          ...TEST_IPS.map((ip) => ({ bucketKey: { contains: ip } })),
          { bucketKey: { startsWith: "rl-test-" } },
          { bucketKey: { contains: "shared-ip-user" } },
        ],
      },
    });
  });

  it("ignores spoofed X-Forwarded-For, trusts Vercel header, normalizes IPv6, and isolates unknown IPs", () => {
    delete env.VERCEL;
    delete env.TRUST_PROXY_HEADERS;
    const spoof1 = new Request("https://sabi.app/api/auth/login", {
      headers: { "x-forwarded-for": "1.2.3.4", "user-agent": "BotA" },
    });
    const spoof2 = new Request("https://sabi.app/api/auth/login", {
      headers: { "x-forwarded-for": "9.9.9.9", "user-agent": "BotA" },
    });
    const otherClient = new Request("https://sabi.app/api/auth/login", {
      headers: { "user-agent": "StudentBrowserB", "accept-language": "en-NG" },
    });
    expect(getClientIpKey(spoof1)).toBe(getClientIpKey(spoof2));
    expect(getClientIpKey(spoof1)).toMatch(/^anon:/);
    expect(getClientIpKey(spoof1)).not.toBe(getClientIpKey(otherClient));

    env.VERCEL = "1";
    expect(normalizeIp("::ffff:203.0.113.10")).toBe("203.0.113.10");
    expect(getClientIpKey(makeVercelReq("::ffff:203.0.113.10"))).toBe(
      "203.0.113.10"
    );
  });

  it("enforces individual endpoint limits and returns Retry-After headers", async () => {
    const ip = TEST_IPS[0];
    for (let i = 0; i < AUTH_RATE_RULES["send-code"].ipLimit; i++) {
      const r = await enforceAuthIpRateLimit(
        makeVercelReq(ip, "/api/auth/send-code"),
        "send-code"
      );
      expect(r.ok).toBe(true);
    }
    const blocked = await sendCodePost(
      makeVercelReq(ip, "/api/auth/send-code")
    );
    expect(blocked.status).toBe(429);
    expect(Number(blocked.headers.get("retry-after"))).toBeGreaterThan(0);
    expect(blocked.headers.get("x-ratelimit-limit")).toBe("10");
    expect(blocked.headers.get("x-ratelimit-remaining")).toBe("0");
    expect(blocked.headers.get("cache-control")).toBe("no-store");
  });

  it("enforces the 60-request global auth ceiling across endpoints from one IP", async () => {
    const ip = TEST_IPS[1];
    const req = makeVercelReq(ip);
    for (let i = 0; i < 20; i++) {
      expect((await enforceAuthIpRateLimit(req, "login")).ok).toBe(true);
    }
    for (let i = 0; i < 20; i++) {
      expect((await enforceAuthIpRateLimit(req, "signup")).ok).toBe(true);
    }
    for (let i = 0; i < 20; i++) {
      expect((await enforceAuthIpRateLimit(req, "logout")).ok).toBe(true);
    }
    const overGlobal = await enforceAuthIpRateLimit(req, "logout");
    expect(overGlobal.ok).toBe(false);
    expect(overGlobal.limit).toBe(GLOBAL_AUTH_IP_LIMIT);
    expect(buildRateLimitHeaders(overGlobal)["X-RateLimit-Limit"]).toBe("60");
  }, 15_000);

  it("supports multiple users sharing one IP while isolating per-contact limits", async () => {
    const ip = TEST_IPS[2];
    for (let i = 0; i < 5; i++) {
      const r = await enforceAuthContactRateLimit(
        "send-code",
        "shared-ip-user-a@uni.ng"
      );
      expect(r?.ok).toBe(true);
    }
    const userABlocked = await enforceAuthContactRateLimit(
      "send-code",
      "shared-ip-user-a@uni.ng"
    );
    const userBAllowed = await enforceAuthContactRateLimit(
      "send-code",
      "shared-ip-user-b@uni.ng"
    );
    expect(userABlocked?.ok).toBe(false);
    expect(userBAllowed?.ok).toBe(true);
    expect((await enforceAuthIpRateLimit(makeVercelReq(ip), "login")).ok).toBe(
      true
    );
  });

  it("handles concurrent requests atomically, persists across restarts, and cleans up expired rows", async () => {
    const bucket = "rl-test-concurrent";
    const results = await Promise.all(
      Array.from({ length: 12 }, () => checkRateLimit(bucket, 5, 60_000))
    );
    expect(results.filter((r) => r.ok)).toHaveLength(5);
    expect(results.filter((r) => !r.ok)).toHaveLength(7);

    const db = getDb();
    const persisted = await db.rateLimitEvent.count({
      where: { bucketKey: bucket },
    });
    expect(persisted).toBe(5);

    const blockedAfterRestart = await loginPost(makeVercelReq(TEST_IPS[3]));
    expect(blockedAfterRestart.status).toBe(400);

    const past = new Date(Date.now() - 120_000);
    await db.rateLimitEvent.create({
      data: { bucketKey: "rl-test-expired", createdAt: past, expiresAt: past },
    });
    const cleaned = await cleanupExpiredRateLimits(new Date());
    expect(cleaned).toBeGreaterThanOrEqual(1);
    expect(
      await db.rateLimitEvent.count({
        where: { bucketKey: "rl-test-expired" },
      })
    ).toBe(0);
  });
});
