import fs from "node:fs";
import { afterAll, describe, expect, it } from "vitest";
import {
  createSession,
  getSessionUser,
  MAX_ACTIVE_SESSIONS_PER_USER,
  requestOtpCode,
  revokeAllUserSessions,
  verifyOtpCode,
} from "@/lib/auth";
import { contactSchema } from "@/lib/auth-schemas";
import { getDb } from "@/lib/db";

if (fs.existsSync(".env.local")) {
  process.loadEnvFile(".env.local");
}

const PURPOSE_EMAIL = "f01-s4-purpose@example.invalid";
const SESSION_EMAIL = "f01-s4-sessions@example.invalid";

describe("F-01 Stage 4: OTP purpose binding, session cap, and E.164 phone canonicalization", () => {
  afterAll(async () => {
    const db = getDb();
    const contacts = [PURPOSE_EMAIL, SESSION_EMAIL];
    await db.user.deleteMany({ where: { contact: { in: contacts } } });
    await db.otpCode.deleteMany({ where: { contact: { in: contacts } } });
  });

  it("canonicalizes Nigerian local and 234 phone numbers to E.164", () => {
    for (const raw of [
      "0803 000 0000",
      "2348030000000",
      "+234 (803) 000-0000",
    ]) {
      expect(contactSchema.safeParse(raw)).toMatchObject({
        success: true,
        data: { contact: "+2348030000000", contactType: "phone" },
      });
    }
  });

  it("binds OTP codes to their flow purpose (signup vs login)", async () => {
    const db = getDb();
    await db.otpCode.deleteMany({ where: { contact: PURPOSE_EMAIL } });

    const issued = await requestOtpCode(PURPOSE_EMAIL, "signup");
    expect(issued.ok).toBe(true);
    if (!issued.ok) return;

    expect(await verifyOtpCode(PURPOSE_EMAIL, issued.code, "login")).toEqual({
      ok: false,
      reason: "missing",
    });
    expect(await verifyOtpCode(PURPOSE_EMAIL, issued.code, "signup")).toEqual({
      ok: true,
    });
  });

  it("caps active sessions per user, prunes expired ones, and supports revokeAllUserSessions", async () => {
    const db = getDb();
    await db.user.deleteMany({ where: { contact: SESSION_EMAIL } });
    const user = await db.user.create({
      data: {
        contact: SESSION_EMAIL,
        contactType: "email",
        isAdultConfirmed: true,
        termsAcceptedAt: new Date(),
      },
    });

    const base = Date.now();
    const tokens: string[] = [];
    for (let i = 0; i < MAX_ACTIVE_SESSIONS_PER_USER + 2; i++) {
      tokens.push(await createSession(user.id, new Date(base + i * 1000)));
    }

    expect(await getSessionUser(tokens[0])).toBeNull();
    expect(await getSessionUser(tokens[1])).toBeNull();
    expect((await getSessionUser(tokens[tokens.length - 1]))?.id).toBe(user.id);

    await revokeAllUserSessions(user.id);
    expect(await getSessionUser(tokens[tokens.length - 1])).toBeNull();
  });
});
