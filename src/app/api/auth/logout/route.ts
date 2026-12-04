import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import {
  buildClearedSessionCookie,
  getSessionCookieName,
  revokeSession,
} from "@/lib/auth";
import {
  forbiddenOriginResponse,
  isSameOriginRequest,
  NO_STORE_HEADERS,
} from "@/lib/request-security";

export async function POST(request: Request) {
  if (!isSameOriginRequest(request)) return forbiddenOriginResponse();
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
