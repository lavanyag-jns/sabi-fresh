import { NextResponse } from "next/server";
import { authContent } from "@/content/auth";
import { requestOtpCode, type OtpRequestResult } from "@/lib/auth";
import { isDevOtpPreviewEnabled } from "@/lib/auth-crypto";
import { sendCodeSchema } from "@/lib/auth-schemas";
import { sendOtpEmail } from "@/lib/mailer";

function rateLimitResponse(result: Extract<OtpRequestResult, { ok: false }>) {
  const error =
    result.reason === "cooldown"
      ? authContent.resendCooldownError
      : authContent.lockedOutError;
  return NextResponse.json(
    { error },
    {
      status: 429,
      headers: { "Retry-After": String(result.retryAfterSeconds) },
    }
  );
}

export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { error: authContent.invalidContactError },
      { status: 400 }
    );
  }

  const parsed = sendCodeSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: authContent.invalidContactError },
      { status: 400 }
    );
  }

  const { contact, contactType } = parsed.data.contact;
  const result = await requestOtpCode(contact);
  if (!result.ok) return rateLimitResponse(result);

  if (contactType === "email") {
    await sendOtpEmail(contact, result.code);
  }

  const payload: { ok: true; message: string; devCode?: string } = {
    ok: true,
    message: authContent.codeSentNotice,
  };
  if (isDevOtpPreviewEnabled()) {
    payload.devCode = result.code;
  }
  return NextResponse.json(payload);
}
