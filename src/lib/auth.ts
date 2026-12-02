import { getDb } from "./db";
import {
  generateOtpCode,
  generateSessionToken,
  hashSecret,
} from "./auth-crypto";

export const OTP_TTL_MS = 10 * 60 * 1000;
export const LOCKOUT_MS = 15 * 60 * 1000;
export const MAX_OTP_ATTEMPTS = 5;
export const SESSION_TTL_MS = 7 * 24 * 60 * 60 * 1000;
export const SESSION_COOKIE_NAME = "sabi_session";

export type OtpVerifyResult =
  | { ok: true }
  | { ok: false; reason: "missing" | "expired" | "invalid" | "locked" };

export async function findActiveLockout(
  contact: string,
  now = new Date()
): Promise<Date | null> {
  const db = getDb();
  const locked = await db.otpCode.findFirst({
    where: { contact, lockedUntil: { gt: now } },
    orderBy: { lockedUntil: "desc" },
    select: { lockedUntil: true },
  });
  return locked?.lockedUntil ?? null;
}

export async function requestOtpCode(
  contact: string,
  now = new Date()
): Promise<{ ok: true; code: string } | { ok: false; lockedUntil: Date }> {
  const lockedUntil = await findActiveLockout(contact, now);
  if (lockedUntil) return { ok: false, lockedUntil };

  const code = generateOtpCode();
  const db = getDb();
  await db.otpCode.create({
    data: {
      contact,
      codeHash: hashSecret(code),
      expiresAt: new Date(now.getTime() + OTP_TTL_MS),
    },
  });
  return { ok: true, code };
}

export async function verifyOtpCode(
  contact: string,
  code: string,
  now = new Date()
): Promise<OtpVerifyResult> {
  const lockedUntil = await findActiveLockout(contact, now);
  if (lockedUntil) return { ok: false, reason: "locked" };

  const db = getDb();
  const record = await db.otpCode.findFirst({
    where: { contact, usedAt: null },
    orderBy: { createdAt: "desc" },
  });
  if (!record) return { ok: false, reason: "missing" };
  if (record.expiresAt <= now) return { ok: false, reason: "expired" };

  if (record.codeHash !== hashSecret(code.trim())) {
    const nextAttempts = record.attempts + 1;
    const isNowLocked = nextAttempts >= MAX_OTP_ATTEMPTS;
    await db.otpCode.update({
      where: { id: record.id },
      data: {
        attempts: nextAttempts,
        lockedUntil: isNowLocked ? new Date(now.getTime() + LOCKOUT_MS) : null,
      },
    });
    return { ok: false, reason: isNowLocked ? "locked" : "invalid" };
  }

  await db.otpCode.update({
    where: { id: record.id },
    data: { usedAt: now },
  });
  return { ok: true };
}

export async function createSession(
  userId: string,
  now = new Date()
): Promise<string> {
  const token = generateSessionToken();
  const db = getDb();
  await db.session.create({
    data: {
      userId,
      tokenHash: hashSecret(token),
      expiresAt: new Date(now.getTime() + SESSION_TTL_MS),
    },
  });
  return token;
}

export async function getSessionUser(rawToken: string, now = new Date()) {
  const db = getDb();
  const session = await db.session.findUnique({
    where: { tokenHash: hashSecret(rawToken) },
    include: {
      user: { select: { id: true, contact: true, contactType: true } },
    },
  });
  if (!session || session.expiresAt <= now) return null;
  return session.user;
}

export async function revokeSession(rawToken: string): Promise<void> {
  const db = getDb();
  await db.session.deleteMany({
    where: { tokenHash: hashSecret(rawToken) },
  });
}

export function buildSessionCookie(token: string) {
  return {
    name: SESSION_COOKIE_NAME,
    value: token,
    httpOnly: true,
    sameSite: "lax" as const,
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: Math.floor(SESSION_TTL_MS / 1000),
  };
}

export function buildClearedSessionCookie() {
  return {
    name: SESSION_COOKIE_NAME,
    value: "",
    httpOnly: true,
    sameSite: "lax" as const,
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 0,
  };
}
