import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { getSessionCookieName, getSessionUser } from "@/lib/auth";
import { NO_STORE_HEADERS } from "@/lib/request-security";

export async function GET() {
  const cookieStore = await cookies();
  const token = cookieStore.get(getSessionCookieName())?.value;
  if (!token) {
    return NextResponse.json({ user: null }, { headers: NO_STORE_HEADERS });
  }
  const user = await getSessionUser(token);
  return NextResponse.json({ user }, { headers: NO_STORE_HEADERS });
}
