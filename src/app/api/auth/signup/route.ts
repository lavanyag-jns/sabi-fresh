import { NextResponse } from "next/server";
import { authContent } from "@/content/auth";
import {
  buildSessionCookie,
  createSession,
  verifyOtpCode,
  type OtpVerifyResult,
} from "@/lib/auth";
import { signupSchema } from "@/lib/auth-schemas";
import { getDb } from "@/lib/db";
import { enforceAuthRateLimit } from "@/lib/rate-limit";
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
      { status: 429 }
    );
  }
  const map = {
    missing: authContent.missingCodeError,
    expired: authContent.expiredCodeError,
    invalid: authContent.invalidCodeError,
  };
  return NextResponse.json({ error: map[reason] }, { status: 400 });
}

async function parseSignupBody(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return {
      ok: false as const,
      response: NextResponse.json(
        { error: authContent.invalidContactError },
        { status: 400 }
      ),
    };
  }
  const parsed = signupSchema.safeParse(body);
  if (!parsed.success) {
    const message =
      parsed.error.issues[0]?.message ?? authContent.invalidContactError;
    return {
      ok: false as const,
      response: NextResponse.json({ error: message }, { status: 400 }),
    };
  }
  return { ok: true as const, data: parsed.data };
}

function rateLimitResponse(retryAfterSeconds: number) {
  return NextResponse.json(
    { error: authContent.rateLimitedError },
    {
      status: 429,
      headers: { "Retry-After": String(retryAfterSeconds) },
    }
  );
}

export async function POST(request: Request) {
  if (!isSameOriginRequest(request)) return forbiddenOriginResponse();
  const input = await parseSignupBody(request);
  if (!input.ok) return input.response;

  const { contact, contactType } = input.data.contact;
  const limit = enforceAuthRateLimit(request, "signup", contact);
  if (!limit.ok) return rateLimitResponse(limit.retryAfterSeconds);

  const verified = await verifyOtpCode(contact, input.data.code, "signup");
  if (!verified.ok) return otpErrorResponse(verified.reason);

  const db = getDb();
  const existing = await db.user.findUnique({ where: { contact } });
  if (existing) {
    return NextResponse.json(
      { error: authContent.accountExistsError },
      { status: 409 }
    );
  }

  const user = await db.user.create({
    data: {
      contact,
      contactType,
      isAdultConfirmed: true,
      termsAcceptedAt: new Date(),
    },
    select: { id: true, contact: true, contactType: true },
  });

  const token = await createSession(user.id);
  const response = NextResponse.json(
    { user },
    { status: 201, headers: NO_STORE_HEADERS }
  );
  response.cookies.set(buildSessionCookie(token));
  return response;
}
