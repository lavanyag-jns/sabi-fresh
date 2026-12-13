// PRD F-11, §4.1 Security
import { NextResponse } from "next/server";
import { getClientIpKey } from "@/lib/client-ip";
import {
  extractSafePaymentEvent,
  getRazorpayWebhookSecret,
  HANDLED_RAZORPAY_EVENTS,
  razorpayWebhookPayloadSchema,
  recordRazorpayWebhookEvent,
  verifyRazorpayWebhookSignature,
} from "@/lib/payments/razorpay-webhook";
import { buildRateLimitHeaders, checkRateLimit } from "@/lib/rate-limit";
import { NO_STORE_HEADERS } from "@/lib/request-security";

const WEBHOOK_IP_LIMIT = 120;
const ONE_MIN_MS = 60 * 1000;

function jsonResponse(body: Record<string, unknown>, status: number) {
  return NextResponse.json(body, { status, headers: NO_STORE_HEADERS });
}

function parseWebhookPayload(rawBody: string) {
  let json: unknown;
  try {
    json = JSON.parse(rawBody);
  } catch {
    return null;
  }
  const parsed = razorpayWebhookPayloadSchema.safeParse(json);
  return parsed.success ? parsed.data : null;
}

async function enforceWebhookIpLimit(request: Request) {
  const ipLimit = await checkRateLimit(
    `webhook:razorpay:ip:${getClientIpKey(request)}`,
    WEBHOOK_IP_LIMIT,
    ONE_MIN_MS
  );
  if (ipLimit.ok) return null;
  return NextResponse.json(
    { error: "Too many webhook requests." },
    { status: 429, headers: buildRateLimitHeaders(ipLimit) }
  );
}

export async function POST(request: Request) {
  const limited = await enforceWebhookIpLimit(request);
  if (limited) return limited;

  const secret = getRazorpayWebhookSecret();
  if (!secret) {
    return jsonResponse({ error: "Webhook secret is not configured." }, 503);
  }

  const rawBody = await request.text();
  const signature = request.headers.get("x-razorpay-signature");
  if (!verifyRazorpayWebhookSignature(rawBody, signature, secret)) {
    return jsonResponse({ error: "Invalid webhook signature." }, 400);
  }

  const parsed = parseWebhookPayload(rawBody);
  if (!parsed) return jsonResponse({ error: "Invalid webhook payload." }, 400);

  if (!HANDLED_RAZORPAY_EVENTS.has(parsed.event)) {
    return jsonResponse(
      { received: true, ignored: true, event: parsed.event },
      200
    );
  }

  const safeData = extractSafePaymentEvent(
    parsed,
    request.headers.get("x-razorpay-event-id"),
    rawBody
  );

  try {
    const result = await recordRazorpayWebhookEvent(safeData);
    return jsonResponse({ received: true, ...result }, 200);
  } catch {
    return jsonResponse({ error: "Could not record payment event." }, 500);
  }
}
