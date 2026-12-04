import fs from "node:fs";
import { afterAll, describe, expect, it } from "vitest";
import {
  hashOtpCode,
  hashSecret,
  isDevOtpPreviewEnabled,
  safeEqualHex,
} from "@/lib/auth-crypto";
import { contactSchema } from "@/lib/auth-schemas";
import {
  createSession,
  getSessionUser,
  MAX_OTP_ATTEMPTS,
  OTP_RESEND_COOLDOWN_MS,
  requestOtpCode,
  revokeSession,
  verifyOtpCode,
} from "@/lib/auth";
import { getDb } from "@/lib/db";
import { buildOtpEmail } from "@/lib/email-template";
import { POST as signupPost } from "@/app/api/auth/signup/route";
import { POST as loginPost } from "@/app/api/auth/login/route";
import { POST as sendCodePost } from "@/app/api/auth/send-code/route";

if (fs.existsSync(".env.local")) {
  process.loadEnvFile(".env.local");
}

const TEST_EMAIL = "f01-test-student@example.invalid";
const LOCK_EMAIL = "f01-lock-student@example.invalid";
const EXPIRE_EMAIL = "f01-expire-student@example.invalid";
const HARDEN_EMAIL = "f01-harden-student@example.invalid";

describe("F-01 auth crypto and database flow", () => {
  afterAll(async () => {
    const db = getDb();
    const contacts = [TEST_EMAIL, LOCK_EMAIL, EXPIRE_EMAIL, HARDEN_EMAIL];
    await db.user.deleteMany({ where: { contact: { in: contacts } } });
    await db.otpCode.deleteMany({ where: { contact: { in: contacts } } });
  });

  it("normalizes email and phone contacts and rejects invalid input", () => {
    expect(contactSchema.safeParse("  Test@Uni.edu.ng ")).toMatchObject({
      success: true,
      data: { contact: "test@uni.edu.ng", contactType: "email" },
    });
    expect(contactSchema.safeParse("+234 803 000 0000")).toMatchObject({
      success: true,
      data: { contact: "+2348030000000", contactType: "phone" },
    });
    expect(contactSchema.safeParse("bad").success).toBe(false);
  });

  it("builds a brand-consistent Sabi OTP email in plain text and HTML", () => {
    const msg = buildOtpEmail("482910");
    expect(msg.subject).toBe("Your Sabi sign-in code");
    expect(msg.text).toContain("482910");
    expect(msg.text).toContain("2 minutes");
    expect(msg.html).toContain("Sabi");
    expect(msg.html).toContain("482910");
    expect(msg.html).toContain("#000000");
    expect(msg.html).toContain("#ffffff");
  });

  it("never enables dev OTP preview in production", () => {
    const prev = process.env.NODE_ENV;
    (process.env as Record<string, string | undefined>).NODE_ENV = "production";
    expect(isDevOtpPreviewEnabled()).toBe(false);
    (process.env as Record<string, string | undefined>).NODE_ENV =
      "development";
    expect(isDevOtpPreviewEnabled()).toBe(true);
    (process.env as Record<string, string | undefined>).NODE_ENV = prev;
  });

  it("keys hashSecret with AUTH_SECRET and requires it in production", () => {
    const env = process.env as Record<string, string | undefined>;
    const prevSecret = env.AUTH_SECRET;
    const prevNodeEnv = env.NODE_ENV;
    try {
      env.AUTH_SECRET = "test-secret-one";
      const h1 = hashSecret("123456");
      env.AUTH_SECRET = "test-secret-two";
      const h2 = hashSecret("123456");
      expect(h1).not.toBe(h2);

      delete env.AUTH_SECRET;
      env.NODE_ENV = "production";
      expect(() => hashSecret("123456")).toThrow("AUTH_SECRET");
      env.AUTH_SECRET = "short-secret";
      expect(() => hashSecret("123456")).toThrow("AUTH_SECRET");
      env.AUTH_SECRET = "a".repeat(32);
      expect(hashOtpCode("a@uni.ng", "123456")).not.toBe(
        hashOtpCode("b@uni.ng", "123456")
      );
      expect(safeEqualHex(h1, h1)).toBe(true);
      expect(safeEqualHex(h1, h2)).toBe(false);
    } finally {
      env.AUTH_SECRET = prevSecret;
      env.NODE_ENV = prevNodeEnv;
    }
  });

  it("hashes OTPs in DB, enforces expiry, and locks out after 5 wrong codes for 15 minutes", async () => {
    const db = getDb();
    await db.otpCode.deleteMany({ where: { contact: LOCK_EMAIL } });

    const issued = await requestOtpCode(LOCK_EMAIL);
    expect(issued.ok).toBe(true);
    if (!issued.ok) return;

    const stored = await db.otpCode.findFirst({
      where: { contact: LOCK_EMAIL },
      orderBy: { createdAt: "desc" },
    });
    expect(stored).not.toBeNull();
    expect(stored?.codeHash).toBe(hashOtpCode(LOCK_EMAIL, issued.code));
    expect(stored?.codeHash).not.toBe(issued.code);

    for (let i = 0; i < MAX_OTP_ATTEMPTS - 1; i++) {
      const attempt = await verifyOtpCode(LOCK_EMAIL, "000000");
      expect(attempt).toEqual({ ok: false, reason: "invalid" });
    }
    const fifth = await verifyOtpCode(LOCK_EMAIL, "000000");
    expect(fifth).toEqual({ ok: false, reason: "locked" });

    const resendWhileLocked = await requestOtpCode(LOCK_EMAIL);
    expect(resendWhileLocked.ok).toBe(false);
  });

  it("rejects OTP codes after 2 minutes", async () => {
    const db = getDb();
    await db.otpCode.deleteMany({ where: { contact: EXPIRE_EMAIL } });
    const issuedAt = new Date();
    const issued = await requestOtpCode(EXPIRE_EMAIL, "login", issuedAt);
    expect(issued.ok).toBe(true);
    if (!issued.ok) return;

    const afterTwoMin = new Date(issuedAt.getTime() + 2 * 60 * 1000 + 1000);
    const res = await verifyOtpCode(
      EXPIRE_EMAIL,
      issued.code,
      "login",
      afterTwoMin
    );
    expect(res).toEqual({ ok: false, reason: "expired" });
  });

  it("enforces resend cooldown, invalidates prior OTPs, stops replay, and locks across resends", async () => {
    const db = getDb();
    await db.otpCode.deleteMany({ where: { contact: HARDEN_EMAIL } });
    const t0 = new Date();
    const first = await requestOtpCode(HARDEN_EMAIL, "login", t0);
    expect(first.ok).toBe(true);
    if (!first.ok) return;

    const tooSoon = await requestOtpCode(
      HARDEN_EMAIL,
      "login",
      new Date(t0.getTime() + 10_000)
    );
    expect(tooSoon.ok).toBe(false);
    if (!tooSoon.ok) expect(tooSoon.reason).toBe("cooldown");

    const t1 = new Date(t0.getTime() + OTP_RESEND_COOLDOWN_MS + 1000);
    const second = await requestOtpCode(HARDEN_EMAIL, "login", t1);
    expect(second.ok).toBe(true);
    if (!second.ok) return;

    const [r1, r2] = await Promise.all([
      verifyOtpCode(HARDEN_EMAIL, second.code, "login", t1),
      verifyOtpCode(HARDEN_EMAIL, second.code, "login", t1),
    ]);
    expect([r1.ok, r2.ok].filter(Boolean)).toHaveLength(1);
    expect(await verifyOtpCode(HARDEN_EMAIL, first.code, "login", t1)).toEqual({
      ok: false,
      reason: "missing",
    });

    const t2 = new Date(t1.getTime() + OTP_RESEND_COOLDOWN_MS + 1000);
    expect((await requestOtpCode(HARDEN_EMAIL, "login", t2)).ok).toBe(true);
    for (let i = 0; i < MAX_OTP_ATTEMPTS - 1; i++) {
      expect(await verifyOtpCode(HARDEN_EMAIL, "000000", "login", t2)).toEqual({
        ok: false,
        reason: "invalid",
      });
    }
    const t3 = new Date(t2.getTime() + OTP_RESEND_COOLDOWN_MS + 1000);
    expect((await requestOtpCode(HARDEN_EMAIL, "login", t3)).ok).toBe(true);
    expect(await verifyOtpCode(HARDEN_EMAIL, "000000", "login", t3)).toEqual({
      ok: false,
      reason: "locked",
    });
  });

  it("enforces 18+ and Terms on signup and completes full signup, login, and session lifecycle", async () => {
    const db = getDb();
    await db.user.deleteMany({ where: { contact: TEST_EMAIL } });
    await db.otpCode.deleteMany({ where: { contact: TEST_EMAIL } });
    await db.rateLimitEvent.deleteMany({
      where: {
        OR: [
          { bucketKey: { contains: TEST_EMAIL } },
          { bucketKey: { contains: "anon:" } },
        ],
      },
    });

    const sendRes = await sendCodePost(
      new Request("http://localhost/api/auth/send-code", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ contact: TEST_EMAIL }),
      })
    );
    expect(sendRes.status).toBe(200);

    const noConsentRes = await signupPost(
      new Request("http://localhost/api/auth/signup", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          contact: TEST_EMAIL,
          code: "123456",
          isAdult: false,
          acceptedTerms: true,
        }),
      })
    );
    expect(noConsentRes.status).toBe(400);

    const tAfterSend = new Date(Date.now() + OTP_RESEND_COOLDOWN_MS + 1000);
    const issued = await requestOtpCode(TEST_EMAIL, "signup", tAfterSend);
    expect(issued.ok).toBe(true);
    if (!issued.ok) return;

    const signupRes = await signupPost(
      new Request("http://localhost/api/auth/signup", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          contact: TEST_EMAIL,
          code: issued.code,
          isAdult: true,
          acceptedTerms: true,
        }),
      })
    );
    expect(signupRes.status).toBe(201);
    const setCookie = signupRes.headers.get("set-cookie") ?? "";
    expect(setCookie).toContain("sabi_session=");
    expect(setCookie.toLowerCase()).toContain("httponly");

    const tAfterSignup = new Date(
      tAfterSend.getTime() + OTP_RESEND_COOLDOWN_MS + 1000
    );
    const loginOtp = await requestOtpCode(TEST_EMAIL, "login", tAfterSignup);
    expect(loginOtp.ok).toBe(true);
    if (!loginOtp.ok) return;

    const loginRes = await loginPost(
      new Request("http://localhost/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ contact: TEST_EMAIL, code: loginOtp.code }),
      })
    );
    expect(loginRes.status).toBe(200);

    const user = await db.user.findUnique({ where: { contact: TEST_EMAIL } });
    expect(user).not.toBeNull();
    if (!user) return;

    const rawToken = await createSession(user.id);
    const storedSession = await db.session.findUnique({
      where: { tokenHash: hashSecret(rawToken) },
    });
    expect(storedSession).not.toBeNull();
    expect(storedSession?.tokenHash).not.toBe(rawToken);

    const activeUser = await getSessionUser(rawToken);
    expect(activeUser?.contact).toBe(TEST_EMAIL);

    await revokeSession(rawToken);
    expect(await getSessionUser(rawToken)).toBeNull();
  });
});
