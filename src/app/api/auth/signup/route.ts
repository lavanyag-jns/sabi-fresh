import { NextResponse } from "next/server";
import { authContent } from "@/content/auth";
import {
  buildSessionCookie,
  createSession,
  verifyOtpCode,
  type OtpVerifyResult,
} from "@/lib/auth";
import { normalizeContact, type NormalizedContact } from "@/lib/auth-crypto";
import { getDb } from "@/lib/db";

interface SignupBody {
  contact?: unknown;
  code?: unknown;
  isAdult?: unknown;
  acceptedTerms?: unknown;
}

type ParseResult =
  | { ok: true; parsed: NormalizedContact; code: string }
  | { ok: false; response: NextResponse };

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

async function parseSignupRequest(request: Request): Promise<ParseResult> {
  let body: SignupBody;
  try {
    body = (await request.json()) as SignupBody;
  } catch {
    return {
      ok: false,
      response: NextResponse.json(
        { error: authContent.invalidContactError },
        { status: 400 }
      ),
    };
  }
  if (body.isAdult !== true || body.acceptedTerms !== true) {
    return {
      ok: false,
      response: NextResponse.json(
        { error: authContent.consentRequiredError },
        { status: 400 }
      ),
    };
  }
  const parsed =
    typeof body.contact === "string" ? normalizeContact(body.contact) : null;
  if (!parsed || typeof body.code !== "string") {
    return {
      ok: false,
      response: NextResponse.json(
        { error: authContent.invalidContactError },
        { status: 400 }
      ),
    };
  }
  return { ok: true, parsed, code: body.code };
}

export async function POST(request: Request) {
  const input = await parseSignupRequest(request);
  if (!input.ok) return input.response;

  const db = getDb();
  const existing = await db.user.findUnique({
    where: { contact: input.parsed.contact },
  });
  if (existing) {
    return NextResponse.json(
      { error: authContent.accountExistsError },
      { status: 409 }
    );
  }

  const verified = await verifyOtpCode(input.parsed.contact, input.code);
  if (!verified.ok) return otpErrorResponse(verified.reason);

  const user = await db.user.create({
    data: {
      contact: input.parsed.contact,
      contactType: input.parsed.contactType,
      isAdultConfirmed: true,
      termsAcceptedAt: new Date(),
    },
    select: { id: true, contact: true, contactType: true },
  });

  const token = await createSession(user.id);
  const response = NextResponse.json({ user }, { status: 201 });
  response.cookies.set(buildSessionCookie(token));
  return response;
}
