import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import {
  buildClearedSessionCookie,
  revokeSession,
  SESSION_COOKIE_NAME,
} from "@/lib/auth";

export async function POST() {
  const cookieStore = await cookies();
  const token = cookieStore.get(SESSION_COOKIE_NAME)?.value;
  if (token) {
    await revokeSession(token);
  }
  const response = NextResponse.json({ ok: true });
  response.cookies.set(buildClearedSessionCookie());
  return response;
}
