import { NextResponse } from "next/server";
import { authContent } from "@/content/auth";
import { requestOtpCode } from "@/lib/auth";
import { isDevOtpPreviewEnabled } from "@/lib/auth-crypto";
import { sendCodeSchema } from "@/lib/auth-schemas";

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

  const result = await requestOtpCode(parsed.data.contact.contact);
  if (!result.ok) {
    return NextResponse.json(
      { error: authContent.lockedOutError },
      { status: 429 }
    );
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
