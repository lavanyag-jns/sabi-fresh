import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { getSessionCookieName, getSessionUser } from "@/lib/auth";
import { getClientIpKey } from "@/lib/client-ip";
import {
  buildRateLimitHeaders,
  checkRateLimit,
  FIFTEEN_MIN_MS,
} from "@/lib/rate-limit";
import { NO_STORE_HEADERS } from "@/lib/request-security";

const ME_IP_LIMIT = 60;

export async function GET(request: Request) {
  const ipLimit = await checkRateLimit(
    `auth:me:ip:${getClientIpKey(request)}`,
    ME_IP_LIMIT,
    FIFTEEN_MIN_MS
  );
  if (!ipLimit.ok) {
    return NextResponse.json(
      { error: "Too many session checks. Please wait a minute." },
      { status: 429, headers: buildRateLimitHeaders(ipLimit) }
    );
  }

  const cookieStore = await cookies();
  const token = cookieStore.get(getSessionCookieName())?.value;
  if (!token) {
    return NextResponse.json({ user: null }, { headers: NO_STORE_HEADERS });
  }
  const user = await getSessionUser(token);
  return NextResponse.json({ user }, { headers: NO_STORE_HEADERS });
}
