import { getClientIpKey } from "./client-ip";
import { getDb } from "./db";

export type AuthRateScope = "send-code" | "login" | "signup" | "logout";

export interface RateLimitResult {
  ok: boolean;
  limit: number;
  remaining: number;
  retryAfterSeconds: number;
  resetEpochSeconds: number;
}

interface ScopeRule {
  ipLimit: number;
  ipWindowMs: number;
  contactLimit?: number;
  contactWindowMs?: number;
}

export const FIFTEEN_MIN_MS = 15 * 60 * 1000;
export const ONE_HOUR_MS = 60 * 60 * 1000;
export const GLOBAL_AUTH_IP_LIMIT = 60;
const CLEANUP_INTERVAL_MS = 5 * 60 * 1000;

export const AUTH_RATE_RULES: Record<AuthRateScope, ScopeRule> = {
  "send-code": {
    ipLimit: 10,
    ipWindowMs: FIFTEEN_MIN_MS,
    contactLimit: 5,
    contactWindowMs: ONE_HOUR_MS,
  },
  login: {
    ipLimit: 20,
    ipWindowMs: FIFTEEN_MIN_MS,
    contactLimit: 10,
    contactWindowMs: FIFTEEN_MIN_MS,
  },
  signup: {
    ipLimit: 20,
    ipWindowMs: FIFTEEN_MIN_MS,
    contactLimit: 10,
    contactWindowMs: FIFTEEN_MIN_MS,
  },
  logout: {
    ipLimit: 30,
    ipWindowMs: FIFTEEN_MIN_MS,
  },
};

let lastCleanupAt = 0;

export async function cleanupExpiredRateLimits(
  now = new Date()
): Promise<number> {
  const db = getDb();
  const res = await db.rateLimitEvent.deleteMany({
    where: { expiresAt: { lte: now } },
  });
  lastCleanupAt = now.getTime();
  return res.count;
}

function triggerThrottledCleanup(now: Date): void {
  if (now.getTime() - lastCleanupAt < CLEANUP_INTERVAL_MS) return;
  lastCleanupAt = now.getTime();
  void cleanupExpiredRateLimits(now).catch(() => undefined);
}

function buildBlockedResult(
  limit: number,
  oldestCreatedAt: Date | undefined,
  windowMs: number,
  now: Date
): RateLimitResult {
  const resetMs = (oldestCreatedAt?.getTime() ?? now.getTime()) + windowMs;
  const retryAfterSeconds = Math.max(
    1,
    Math.ceil((resetMs - now.getTime()) / 1000)
  );
  return {
    ok: false,
    limit,
    remaining: 0,
    retryAfterSeconds,
    resetEpochSeconds: Math.ceil(resetMs / 1000),
  };
}

type TxClient = Parameters<
  Parameters<ReturnType<typeof getDb>["$transaction"]>[0]
>[0];

async function checkBucketInTx(
  tx: TxClient,
  bucketKey: string,
  limit: number,
  windowMs: number,
  now: Date
): Promise<RateLimitResult> {
  const cutoff = new Date(now.getTime() - windowMs);
  const expiresAt = new Date(now.getTime() + windowMs);
  await tx.$executeRaw`SELECT pg_advisory_xact_lock(hashtext(${bucketKey}))`;
  const count = await tx.rateLimitEvent.count({
    where: { bucketKey, createdAt: { gt: cutoff } },
  });
  if (count >= limit) {
    const oldest = await tx.rateLimitEvent.findFirst({
      where: { bucketKey, createdAt: { gt: cutoff } },
      orderBy: { createdAt: "asc" },
      select: { createdAt: true },
    });
    return buildBlockedResult(limit, oldest?.createdAt, windowMs, now);
  }
  await tx.rateLimitEvent.create({
    data: { bucketKey, createdAt: now, expiresAt },
  });
  return {
    ok: true,
    limit,
    remaining: Math.max(0, limit - count - 1),
    retryAfterSeconds: 0,
    resetEpochSeconds: Math.ceil(expiresAt.getTime() / 1000),
  };
}

export async function checkRateLimit(
  bucketKey: string,
  limit: number,
  windowMs: number,
  now = new Date()
): Promise<RateLimitResult> {
  triggerThrottledCleanup(now);
  const db = getDb();
  return db.$transaction(
    (tx) => checkBucketInTx(tx, bucketKey, limit, windowMs, now),
    { maxWait: 5000, timeout: 10000 }
  );
}

export async function enforceAuthIpRateLimit(
  request: Request,
  scope: AuthRateScope,
  now = new Date()
): Promise<RateLimitResult> {
  triggerThrottledCleanup(now);
  const ipKey = getClientIpKey(request);
  const rule = AUTH_RATE_RULES[scope];
  const db = getDb();
  return db.$transaction(
    async (tx) => {
      const globalRes = await checkBucketInTx(
        tx,
        `global:ip:${ipKey}`,
        GLOBAL_AUTH_IP_LIMIT,
        FIFTEEN_MIN_MS,
        now
      );
      if (!globalRes.ok) return globalRes;
      return checkBucketInTx(
        tx,
        `${scope}:ip:${ipKey}`,
        rule.ipLimit,
        rule.ipWindowMs,
        now
      );
    },
    { maxWait: 5000, timeout: 10000 }
  );
}

export async function enforceAuthContactRateLimit(
  scope: AuthRateScope,
  contact: string,
  now = new Date()
): Promise<RateLimitResult | null> {
  const rule = AUTH_RATE_RULES[scope];
  if (!rule.contactLimit || !rule.contactWindowMs) return null;
  return checkRateLimit(
    `${scope}:contact:${contact}`,
    rule.contactLimit,
    rule.contactWindowMs,
    now
  );
}

export function buildRateLimitHeaders(
  result: RateLimitResult
): Record<string, string> {
  return {
    "Retry-After": String(result.retryAfterSeconds),
    "X-RateLimit-Limit": String(result.limit),
    "X-RateLimit-Remaining": String(result.remaining),
    "X-RateLimit-Reset": String(result.resetEpochSeconds),
    "Cache-Control": "no-store",
  };
}
