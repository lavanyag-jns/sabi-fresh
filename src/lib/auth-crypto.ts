import crypto from "node:crypto";

export type ContactType = "email" | "phone";

export interface NormalizedContact {
  contact: string;
  contactType: ContactType;
}

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PHONE_RE = /^\+?[0-9]{7,15}$/;

export function normalizeContact(raw: string): NormalizedContact | null {
  const trimmed = raw.trim();
  if (!trimmed) return null;

  if (trimmed.includes("@")) {
    const email = trimmed.toLowerCase();
    return EMAIL_RE.test(email)
      ? { contact: email, contactType: "email" }
      : null;
  }

  const digits = trimmed.replace(/[\s()-]/g, "");
  return PHONE_RE.test(digits)
    ? { contact: digits, contactType: "phone" }
    : null;
}

export function generateOtpCode(): string {
  return crypto.randomInt(100000, 1000000).toString();
}

const MIN_AUTH_SECRET_LENGTH = 32;

function getAuthSecret(): string {
  const secret = process.env.AUTH_SECRET?.trim();
  if (process.env.NODE_ENV === "production") {
    if (!secret || secret.length < MIN_AUTH_SECRET_LENGTH) {
      throw new Error(
        `AUTH_SECRET must be at least ${MIN_AUTH_SECRET_LENGTH} characters in production`
      );
    }
    return secret;
  }
  return secret || "sabi-local-dev-fallback-secret";
}

export function hashSecret(value: string): string {
  return crypto
    .createHmac("sha256", getAuthSecret())
    .update(value)
    .digest("hex");
}

export function hashOtpCode(contact: string, code: string): string {
  return hashSecret(`${contact}:${code}`);
}

export function safeEqualHex(a: string, b: string): boolean {
  const bufA = Buffer.from(a, "hex");
  const bufB = Buffer.from(b, "hex");
  if (bufA.length === 0 || bufA.length !== bufB.length) return false;
  return crypto.timingSafeEqual(bufA, bufB);
}

export function generateSessionToken(): string {
  return crypto.randomBytes(32).toString("hex");
}

export function isDevOtpPreviewEnabled(): boolean {
  return process.env.NODE_ENV === "development";
}
