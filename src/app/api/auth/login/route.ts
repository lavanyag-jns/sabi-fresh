import { NextResponse } from "next/server";
import { authContent } from "@/content/auth";
import {
  buildSessionCookie,
  createSession,
  verifyOtpCode,
  type OtpVerifyResult,
} from "@/lib/auth";
import { normalizeContact } from "@/lib/auth-crypto";
import { getDb } from "@/lib/db";

interface LoginBody {
  contact?: unknown;
  code?: unknown;
}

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

export async function POST(request: Request) {
  let body: LoginBody;
  try {
    body = (await request.json()) as LoginBody;
  } catch {
    return NextResponse.json(
      { error: authContent.invalidContactError },
      { status: 400 }
    );
  }

  const parsed =
    typeof body.contact === "string" ? normalizeContact(body.contact) : null;
  if (!parsed || typeof body.code !== "string") {
    return NextResponse.json(
      { error: authContent.invalidContactError },
      { status: 400 }
    );
  }

  const db = getDb();
  const user = await db.user.findUnique({
    where: { contact: parsed.contact },
    select: { id: true, contact: true, contactType: true },
  });
  if (!user) {
    return NextResponse.json(
      { error: authContent.accountNotFoundError },
      { status: 404 }
    );
  }

  const verified = await verifyOtpCode(parsed.contact, body.code);
  if (!verified.ok) return otpErrorResponse(verified.reason);

  const token = await createSession(user.id);
  const response = NextResponse.json({ user });
  response.cookies.set(buildSessionCookie(token));
  return response;
}
