// PRD F-11, EC-12
import { NextResponse } from "next/server";
import { getClientIpKey } from "@/lib/client-ip";
import { logError } from "@/lib/logger";
import {
  getFlutterwaveSecretKey,
  RECONCILE_WINDOW_HOURS,
  reconcileFlutterwaveTransactions,
  verifyCronAuthorization,
} from "@/lib/payments/flutterwave-reconcile";
import {
  buildRateLimitHeaders,
  checkRateLimit,
  FIFTEEN_MIN_MS,
} from "@/lib/rate-limit";
import { NO_STORE_HEADERS } from "@/lib/request-security";

const CRON_IP_LIMIT = 30;

function jsonResponse(body: Record<string, unknown>, status: number) {
  return NextResponse.json(body, { status, headers: NO_STORE_HEADERS });
}

export async function GET(request: Request) {
  const ipLimit = await checkRateLimit(
    `cron:reconcile-flw:ip:${getClientIpKey(request)}`,
    CRON_IP_LIMIT,
    FIFTEEN_MIN_MS
  );
  if (!ipLimit.ok) {
    return NextResponse.json(
      { error: "Too many cron requests." },
      { status: 429, headers: buildRateLimitHeaders(ipLimit) }
    );
  }

  const cronSecret = process.env.CRON_SECRET?.trim() ?? "";
  const flwKey = getFlutterwaveSecretKey();
  if (!cronSecret || !flwKey) {
    return jsonResponse(
      { error: "Reconciliation cron is not configured." },
      503
    );
  }

  const auth = request.headers.get("authorization");
  if (!verifyCronAuthorization(auth, cronSecret)) {
    return jsonResponse({ error: "Unauthorized." }, 401);
  }

  try {
    const summary = await reconcileFlutterwaveTransactions(
      flwKey,
      RECONCILE_WINDOW_HOURS
    );
    return jsonResponse({ ok: true, ...summary }, 200);
  } catch {
    logError("payment.reconcile.failed", { provider: "flutterwave" });
    return jsonResponse({ error: "Flutterwave reconciliation failed." }, 502);
  }
}
