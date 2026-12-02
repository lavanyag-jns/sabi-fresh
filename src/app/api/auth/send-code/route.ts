import { NextResponse } from "next/server";
import { authContent } from "@/content/auth";
import { requestOtpCode } from "@/lib/auth";
import { isDevOtpPreviewEnabled, normalizeContact } from "@/lib/auth-crypto";

export async function POST(request: Request) {
  let body: { contact?: unknown };
  try {
    body = (await request.json()) as { contact?: unknown };
  } catch {
    return NextResponse.json(
      { error: authContent.invalidContactError },
      { status: 400 }
    );
  }

  const parsed =
    typeof body.contact === "string" ? normalizeContact(body.contact) : null;
  if (!parsed) {
    return NextResponse.json(
      { error: authContent.invalidContactError },
      { status: 400 }
    );
  }

  const result = await requestOtpCode(parsed.contact);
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
