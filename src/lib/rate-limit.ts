export type RateLimitResult =
  { ok: true } | { ok: false; retryAfterSeconds: number };

export type AuthRateScope = "send-code" | "login" | "signup";

interface ScopeRule {
  ipLimit: number;
  ipWindowMs: number;
  contactLimit: number;
  contactWindowMs: number;
}

const FIFTEEN_MIN_MS = 15 * 60 * 1000;
const ONE_HOUR_MS = 60 * 60 * 1000;
const MAX_BUCKETS = 5000;

const SCOPE_RULES: Record<AuthRateScope, ScopeRule> = {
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
};

const buckets = new Map<string, number[]>();

function pruneBuckets(now: number): void {
  if (buckets.size < MAX_BUCKETS) return;
  for (const [key, stamps] of buckets) {
    const fresh = stamps.filter((t) => now - t < ONE_HOUR_MS);
    if (fresh.length === 0) buckets.delete(key);
    else buckets.set(key, fresh);
  }
}

export function getClientIp(request: Request): string {
  const forwarded = request.headers.get("x-forwarded-for");
  if (forwarded) {
    const first = forwarded.split(",")[0]?.trim();
    if (first) return first;
  }
  const realIp = request.headers.get("x-real-ip")?.trim();
  return realIp || "unknown";
}

export function checkRateLimit(
  key: string,
  limit: number,
  windowMs: number,
  now = Date.now()
): RateLimitResult {
  pruneBuckets(now);
  const cutoff = now - windowMs;
  const recent = (buckets.get(key) ?? []).filter((t) => t > cutoff);
  if (recent.length >= limit) {
    const oldest = recent[0] ?? now;
    const retryAfterSeconds = Math.max(
      1,
      Math.ceil((oldest + windowMs - now) / 1000)
    );
    buckets.set(key, recent);
    return { ok: false, retryAfterSeconds };
  }
  recent.push(now);
  buckets.set(key, recent);
  return { ok: true };
}

export function enforceAuthRateLimit(
  request: Request,
  scope: AuthRateScope,
  contact?: string,
  now = Date.now()
): RateLimitResult {
  const rule = SCOPE_RULES[scope];
  const ip = getClientIp(request);
  const ipRes = checkRateLimit(
    `${scope}:ip:${ip}`,
    rule.ipLimit,
    rule.ipWindowMs,
    now
  );
  if (!ipRes.ok) return ipRes;

  if (!contact) return { ok: true };
  return checkRateLimit(
    `${scope}:contact:${contact}`,
    rule.contactLimit,
    rule.contactWindowMs,
    now
  );
}

export function resetRateLimits(): void {
  buckets.clear();
}
