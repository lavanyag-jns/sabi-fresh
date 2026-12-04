import { getDb } from "./db";
import type { OtpPurpose } from "./auth-schemas";
import {
  generateOtpCode,
  generateSessionToken,
  hashOtpCode,
  hashSecret,
  safeEqualHex,
} from "./auth-crypto";

export const OTP_TTL_MS = 2 * 60 * 1000;
export const OTP_TTL_SECONDS = Math.floor(OTP_TTL_MS / 1000);
export const OTP_RESEND_COOLDOWN_MS = 60 * 1000;
export const LOCKOUT_MS = 15 * 60 * 1000;
export const MAX_OTP_ATTEMPTS = 5;
export const SESSION_TTL_MS = 7 * 24 * 60 * 60 * 1000;
export const MAX_ACTIVE_SESSIONS_PER_USER = 5;
export const SESSION_COOKIE_NAME = "sabi_session";

export type OtpRequestResult =
  | { ok: true; code: string }
  | { ok: false; reason: "locked" | "cooldown"; retryAfterSeconds: number };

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

async function findCooldownRemainingMs(
  contact: string,
  now: Date
): Promise<number> {
  const db = getDb();
  const latest = await db.otpCode.findFirst({
    where: { contact },
    orderBy: { createdAt: "desc" },
    select: { createdAt: true },
  });
  if (!latest) return 0;
  const elapsed = now.getTime() - latest.createdAt.getTime();
  return elapsed < OTP_RESEND_COOLDOWN_MS
    ? OTP_RESEND_COOLDOWN_MS - elapsed
    : 0;
}

async function checkOtpRequestBlock(
  contact: string,
  now: Date
): Promise<Extract<OtpRequestResult, { ok: false }> | null> {
  const lockedUntil = await findActiveLockout(contact, now);
  if (lockedUntil) {
    const retryAfterSeconds = Math.max(
      1,
      Math.ceil((lockedUntil.getTime() - now.getTime()) / 1000)
    );
    return { ok: false, reason: "locked", retryAfterSeconds };
  }
  const cooldownMs = await findCooldownRemainingMs(contact, now);
  if (cooldownMs > 0) {
    return {
      ok: false,
      reason: "cooldown",
      retryAfterSeconds: Math.max(1, Math.ceil(cooldownMs / 1000)),
    };
  }
  return null;
}

export async function requestOtpCode(
  contact: string,
  purpose: OtpPurpose = "login",
  now = new Date()
): Promise<OtpRequestResult> {
  const blocked = await checkOtpRequestBlock(contact, now);
  if (blocked) return blocked;

  const code = generateOtpCode();
  const staleCutoff = new Date(now.getTime() - LOCKOUT_MS);
  const db = getDb();
  await db.$transaction(async (tx) => {
    await tx.otpCode.deleteMany({
      where: { contact, createdAt: { lt: staleCutoff } },
    });
    await tx.otpCode.updateMany({
      where: { contact, usedAt: null },
      data: { usedAt: now },
    });
    await tx.otpCode.create({
      data: {
        contact,
        purpose,
        codeHash: hashOtpCode(contact, code, purpose),
        expiresAt: new Date(now.getTime() + OTP_TTL_MS),
        createdAt: now,
      },
    });
  });
  return { ok: true, code };
}

async function recordFailedAttempt(
  contact: string,
  recordId: string,
  now: Date
): Promise<OtpVerifyResult> {
  const db = getDb();
  const windowStart = new Date(now.getTime() - LOCKOUT_MS);
  const isNowLocked = await db.$transaction(async (tx) => {
    await tx.otpCode.update({
      where: { id: recordId },
      data: { attempts: { increment: 1 } },
    });
    const total = await tx.otpCode.aggregate({
      where: { contact, createdAt: { gte: windowStart } },
      _sum: { attempts: true },
    });
    const failedCount = total._sum.attempts ?? 0;
    if (failedCount < MAX_OTP_ATTEMPTS) return false;
    await tx.otpCode.update({
      where: { id: recordId },
      data: { lockedUntil: new Date(now.getTime() + LOCKOUT_MS) },
    });
    return true;
  });
  return { ok: false, reason: isNowLocked ? "locked" : "invalid" };
}

export async function verifyOtpCode(
  contact: string,
  code: string,
  purpose: OtpPurpose = "login",
  now = new Date()
): Promise<OtpVerifyResult> {
  const lockedUntil = await findActiveLockout(contact, now);
  if (lockedUntil) return { ok: false, reason: "locked" };

  const db = getDb();
  const record = await db.otpCode.findFirst({
    where: { contact, purpose, usedAt: null },
    orderBy: { createdAt: "desc" },
  });
  if (!record) return { ok: false, reason: "missing" };
  if (record.expiresAt <= now) return { ok: false, reason: "expired" };

  const expectedHash = hashOtpCode(contact, code.trim(), purpose);
  if (!safeEqualHex(record.codeHash, expectedHash)) {
    return recordFailedAttempt(contact, record.id, now);
  }

  const consumed = await db.otpCode.updateMany({
    where: { id: record.id, usedAt: null, expiresAt: { gt: now } },
    data: { usedAt: now },
  });
  return consumed.count === 1 ? { ok: true } : { ok: false, reason: "missing" };
}

export async function createSession(
  userId: string,
  now = new Date()
): Promise<string> {
  const token = generateSessionToken();
  const db = getDb();
  await db.$transaction(async (tx) => {
    await tx.session.deleteMany({
      where: { userId, expiresAt: { lte: now } },
    });
    await tx.session.create({
      data: {
        userId,
        tokenHash: hashSecret(token),
        expiresAt: new Date(now.getTime() + SESSION_TTL_MS),
        createdAt: now,
      },
    });
    const excess = await tx.session.findMany({
      where: { userId },
      orderBy: { createdAt: "desc" },
      skip: MAX_ACTIVE_SESSIONS_PER_USER,
      select: { id: true },
    });
    if (excess.length > 0) {
      await tx.session.deleteMany({
        where: { id: { in: excess.map((s) => s.id) } },
      });
    }
  });
  return token;
}

export async function revokeAllUserSessions(userId: string): Promise<void> {
  const db = getDb();
  await db.session.deleteMany({ where: { userId } });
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

export function getSessionCookieName(): string {
  return process.env.NODE_ENV === "production"
    ? "__Host-sabi_session"
    : SESSION_COOKIE_NAME;
}

export function buildSessionCookie(token: string) {
  return {
    name: getSessionCookieName(),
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
    name: getSessionCookieName(),
    value: "",
    httpOnly: true,
    sameSite: "lax" as const,
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 0,
  };
}
