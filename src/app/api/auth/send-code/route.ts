import { NextResponse } from "next/server";
import { authContent } from "@/content/auth";
import {
  OTP_TTL_SECONDS,
  requestOtpCode,
  type OtpRequestResult,
} from "@/lib/auth";
import { isDevOtpPreviewEnabled } from "@/lib/auth-crypto";
import { sendCodeSchema } from "@/lib/auth-schemas";
import { sendOtpEmail } from "@/lib/mailer";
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

function rateLimitResponse(error: string, result: RateLimitResult) {
  return NextResponse.json(
    { error },
    { status: 429, headers: buildRateLimitHeaders(result) }
  );
}

function otpLimitResponse(result: Extract<OtpRequestResult, { ok: false }>) {
  const error =
    result.reason === "cooldown"
      ? authContent.resendCooldownError
      : authContent.lockedOutError;
  return NextResponse.json(
    { error },
    {
      status: 429,
      headers: {
        ...NO_STORE_HEADERS,
        "Retry-After": String(result.retryAfterSeconds),
      },
    }
  );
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
  return parsed.success ? parsed.data : null;
}

export async function POST(request: Request) {
  if (!isSameOriginRequest(request)) return forbiddenOriginResponse();
  const ipLimit = await enforceAuthIpRateLimit(request, "send-code");
  if (!ipLimit.ok) {
    return rateLimitResponse(authContent.rateLimitedError, ipLimit);
  }

  const data = await parseSendCodeBody(request);
  if (!data) {
    return NextResponse.json(
      { error: authContent.invalidContactError },
      { status: 400, headers: NO_STORE_HEADERS }
    );
  }

  const { contact, contactType } = data.contact;
  const contactLimit = await enforceAuthContactRateLimit("send-code", contact);
  if (contactLimit && !contactLimit.ok) {
    return rateLimitResponse(authContent.rateLimitedError, contactLimit);
  }

  const result = await requestOtpCode(contact, data.purpose);
  if (!result.ok) return otpLimitResponse(result);

  const delivered = await deliverOtpCode(contact, contactType, result.code);
  if (!delivered) {
    return NextResponse.json(
      { error: authContent.deliveryUnavailableError },
      { status: 503, headers: NO_STORE_HEADERS }
    );
  }

  const payload: {
    ok: true;
    message: string;
    expiresInSeconds: number;
    devCode?: string;
  } = {
    ok: true,
    message: authContent.codeSentNotice,
    expiresInSeconds: OTP_TTL_SECONDS,
  };
  if (isDevOtpPreviewEnabled()) payload.devCode = result.code;
  return NextResponse.json(payload, { headers: NO_STORE_HEADERS });
}
