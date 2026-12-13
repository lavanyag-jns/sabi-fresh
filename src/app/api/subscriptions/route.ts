// PRD F-11
import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { z } from "zod";
import { getSessionCookieName, getSessionUser } from "@/lib/auth";
import { SUBSCRIPTION_PLANS } from "@/lib/payments/plans";
import {
  applySubscriptionChange,
  getSubscriptionSnapshot,
  previewSubscriptionChange,
} from "@/lib/payments/subscriptions";
import {
  buildRateLimitHeaders,
  checkRateLimit,
  FIFTEEN_MIN_MS,
} from "@/lib/rate-limit";
import {
  forbiddenOriginResponse,
  isSameOriginRequest,
  NO_STORE_HEADERS,
} from "@/lib/request-security";

const READ_LIMIT = 60;
const WRITE_LIMIT = 30;

const subscriptionChangeSchema = z.object({
  targetPlanId: z.enum(["free", "weekly", "monthly"]),
  immediate: z.boolean().optional(),
  preview: z.boolean().optional(),
});

async function getAuthenticatedUserId(): Promise<string | null> {
  const cookieStore = await cookies();
  const token = cookieStore.get(getSessionCookieName())?.value;
  const user = token ? await getSessionUser(token) : null;
  return user?.id ?? null;
}

function jsonResponse(body: Record<string, unknown>, status: number) {
  return NextResponse.json(body, { status, headers: NO_STORE_HEADERS });
}

async function enforceLimit(bucketKey: string, max: number) {
  const limit = await checkRateLimit(bucketKey, max, FIFTEEN_MIN_MS);
  if (limit.ok) return null;
  return NextResponse.json(
    { error: "Too many subscription requests. Please wait a minute." },
    { status: 429, headers: buildRateLimitHeaders(limit) }
  );
}

export async function GET() {
  const userId = await getAuthenticatedUserId();
  if (!userId) return jsonResponse({ error: "Authentication required." }, 401);

  const limited = await enforceLimit(
    `subscriptions:read:${userId}`,
    READ_LIMIT
  );
  if (limited) return limited;

  const subscription = await getSubscriptionSnapshot(userId);
  return jsonResponse(
    { subscription, plans: Object.values(SUBSCRIPTION_PLANS) },
    200
  );
}

export async function POST(request: Request) {
  if (!isSameOriginRequest(request)) return forbiddenOriginResponse();

  const userId = await getAuthenticatedUserId();
  if (!userId) return jsonResponse({ error: "Authentication required." }, 401);

  const limited = await enforceLimit(
    `subscriptions:write:${userId}`,
    WRITE_LIMIT
  );
  if (limited) return limited;

  let raw: unknown;
  try {
    raw = await request.json();
  } catch {
    return jsonResponse({ error: "Invalid JSON body." }, 400);
  }
  const parsed = subscriptionChangeSchema.safeParse(raw);
  if (!parsed.success) {
    return jsonResponse({ error: "Invalid subscription change request." }, 400);
  }

  if (parsed.data.preview) {
    const proration = await previewSubscriptionChange({
      userId,
      targetPlanId: parsed.data.targetPlanId,
      immediate: parsed.data.immediate,
    });
    return jsonResponse({ preview: true, proration }, 200);
  }

  const result = await applySubscriptionChange({
    userId,
    targetPlanId: parsed.data.targetPlanId,
    immediate: parsed.data.immediate,
  });
  return jsonResponse({ preview: false, ...result }, 200);
}
