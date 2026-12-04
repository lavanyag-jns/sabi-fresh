import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { authContent } from "@/content/auth";
import {
  buildClearedSessionCookie,
  getSessionCookieName,
  revokeSession,
} from "@/lib/auth";
import {
  buildRateLimitHeaders,
  enforceAuthIpRateLimit,
} from "@/lib/rate-limit";
import {
  forbiddenOriginResponse,
  isSameOriginRequest,
  NO_STORE_HEADERS,
} from "@/lib/request-security";

export async function POST(request: Request) {
  if (!isSameOriginRequest(request)) return forbiddenOriginResponse();
  const ipLimit = await enforceAuthIpRateLimit(request, "logout");
  if (!ipLimit.ok) {
    return NextResponse.json(
      { error: authContent.rateLimitedError },
      { status: 429, headers: buildRateLimitHeaders(ipLimit) }
    );
  }

  const cookieStore = await cookies();
  const token = cookieStore.get(getSessionCookieName())?.value;
  if (token) {
    await revokeSession(token);
  }
  const response = NextResponse.json(
    { ok: true },
    { headers: NO_STORE_HEADERS }
  );
  response.cookies.set(buildClearedSessionCookie());
  return response;
}
