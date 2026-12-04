import { NextResponse } from "next/server";
import { authContent } from "@/content/auth";
import {
  buildSessionCookie,
  createSession,
  verifyOtpCode,
  type OtpVerifyResult,
} from "@/lib/auth";
import { loginSchema } from "@/lib/auth-schemas";
import { getDb } from "@/lib/db";
import {
  buildRateLimitHeaders,
  enforceAuthContactRateLimit,
  enforceAuthIpRateLimit,
  type RateLimitResult,
} from "@/lib/rate-limit";
import {
  forbiddenOriginResponse,
  isSameOriginRequest,
  NO_STORE_HEADERS,
} from "@/lib/request-security";

function otpErrorResponse(
  reason: Extract<OtpVerifyResult, { ok: false }>["reason"]
) {
  if (reason === "locked") {
    return NextResponse.json(
      { error: authContent.lockedOutError },
      { status: 429, headers: NO_STORE_HEADERS }
    );
  }
  const map = {
    missing: authContent.missingCodeError,
    expired: authContent.expiredCodeError,
    invalid: authContent.invalidCodeError,
  };
  return NextResponse.json(
    { error: map[reason] },
    { status: 400, headers: NO_STORE_HEADERS }
  );
}

function rateLimitResponse(result: RateLimitResult) {
  return NextResponse.json(
    { error: authContent.rateLimitedError },
    { status: 429, headers: buildRateLimitHeaders(result) }
  );
}

async function parseLoginBody(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return {
      ok: false as const,
      response: NextResponse.json(
        { error: authContent.invalidContactError },
        { status: 400, headers: NO_STORE_HEADERS }
      ),
    };
  }
  const parsed = loginSchema.safeParse(body);
  if (!parsed.success) {
    const message =
      parsed.error.issues[0]?.message ?? authContent.invalidContactError;
    return {
      ok: false as const,
      response: NextResponse.json(
        { error: message },
        { status: 400, headers: NO_STORE_HEADERS }
      ),
    };
  }
  return { ok: true as const, data: parsed.data };
}

export async function POST(request: Request) {
  if (!isSameOriginRequest(request)) return forbiddenOriginResponse();
  const ipLimit = await enforceAuthIpRateLimit(request, "login");
  if (!ipLimit.ok) return rateLimitResponse(ipLimit);

  const input = await parseLoginBody(request);
  if (!input.ok) return input.response;

  const { contact } = input.data.contact;
  const contactLimit = await enforceAuthContactRateLimit("login", contact);
  if (contactLimit && !contactLimit.ok) return rateLimitResponse(contactLimit);

  const verified = await verifyOtpCode(contact, input.data.code, "login");
  if (!verified.ok) return otpErrorResponse(verified.reason);

  const db = getDb();
  const user = await db.user.findUnique({
    where: { contact },
    select: { id: true, contact: true, contactType: true },
  });
  if (!user) {
    return NextResponse.json(
      { error: authContent.accountNotFoundError },
      { status: 404, headers: NO_STORE_HEADERS }
    );
  }

  const token = await createSession(user.id);
  const response = NextResponse.json({ user }, { headers: NO_STORE_HEADERS });
  response.cookies.set(buildSessionCookie(token));
  return response;
}
