import { NextResponse } from "next/server";
import { authContent } from "@/content/auth";

export const NO_STORE_HEADERS = {
  "Cache-Control": "no-store",
} as const;

function getExpectedHost(request: Request): string {
  const forwardedHost = request.headers.get("x-forwarded-host")?.split(",")[0];
  if (forwardedHost?.trim()) return forwardedHost.trim().toLowerCase();
  const host = request.headers.get("host")?.trim();
  if (host) return host.toLowerCase();
  try {
    return new URL(request.url).host.toLowerCase();
  } catch {
    return "";
  }
}

export function isSameOriginRequest(request: Request): boolean {
  const fetchSite = request.headers.get("sec-fetch-site")?.toLowerCase();
  if (fetchSite === "cross-site") return false;

  const origin = request.headers.get("origin")?.trim();
  if (!origin) return true;

  const expectedHost = getExpectedHost(request);
  if (!expectedHost) return false;

  try {
    return new URL(origin).host.toLowerCase() === expectedHost;
  } catch {
    return false;
  }
}

export function forbiddenOriginResponse() {
  return NextResponse.json(
    { error: authContent.serverError },
    { status: 403, headers: NO_STORE_HEADERS }
  );
}
