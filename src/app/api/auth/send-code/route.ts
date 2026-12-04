import { NextResponse } from "next/server";
import { authContent } from "@/content/auth";
import { requestOtpCode, type OtpRequestResult } from "@/lib/auth";
import { isDevOtpPreviewEnabled } from "@/lib/auth-crypto";
import { sendCodeSchema } from "@/lib/auth-schemas";
import { sendOtpEmail } from "@/lib/mailer";
import { enforceAuthRateLimit } from "@/lib/rate-limit";
import {
  forbiddenOriginResponse,
  isSameOriginRequest,
  NO_STORE_HEADERS,
} from "@/lib/request-security";

function rateLimitResponse(error: string, retryAfterSeconds: number) {
  return NextResponse.json(
    { error },
    {
      status: 429,
      headers: { "Retry-After": String(retryAfterSeconds) },
    }
  );
}

function otpLimitResponse(result: Extract<OtpRequestResult, { ok: false }>) {
  const error =
    result.reason === "cooldown"
      ? authContent.resendCooldownError
      : authContent.lockedOutError;
  return rateLimitResponse(error, result.retryAfterSeconds);
}

async function deliverOtpCode(
  contact: string,
  contactType: "email" | "phone",
  code: string
): Promise<boolean> {
  const isProd = process.env.NODE_ENV === "production";
  if (contactType === "phone") return !isProd;
  try {
    const sent = await sendOtpEmail(contact, code);
    return isProd ? sent : true;
  } catch {
    return !isProd;
  }
}

async function parseSendCodeBody(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return null;
  }
  const parsed = sendCodeSchema.safeParse(body);
  return parsed.success ? parsed.data.contact : null;
}

export async function POST(request: Request) {
  if (!isSameOriginRequest(request)) return forbiddenOriginResponse();
  const contactInfo = await parseSendCodeBody(request);
  if (!contactInfo) {
    const ipLimit = enforceAuthRateLimit(request, "send-code");
    if (!ipLimit.ok) {
      return rateLimitResponse(
        authContent.rateLimitedError,
        ipLimit.retryAfterSeconds
      );
    }
    return NextResponse.json(
      { error: authContent.invalidContactError },
      { status: 400 }
    );
  }

  const { contact, contactType } = contactInfo;
  const limit = enforceAuthRateLimit(request, "send-code", contact);
  if (!limit.ok) {
    return rateLimitResponse(
      authContent.rateLimitedError,
      limit.retryAfterSeconds
    );
  }

  const result = await requestOtpCode(contact);
  if (!result.ok) return otpLimitResponse(result);

  const delivered = await deliverOtpCode(contact, contactType, result.code);
  if (!delivered) {
    return NextResponse.json(
      { error: authContent.deliveryUnavailableError },
      { status: 503 }
    );
  }

  const payload: { ok: true; message: string; devCode?: string } = {
    ok: true,
    message: authContent.codeSentNotice,
  };
  if (isDevOtpPreviewEnabled()) payload.devCode = result.code;
  return NextResponse.json(payload, { headers: NO_STORE_HEADERS });
}
