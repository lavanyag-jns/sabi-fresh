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

export function hashSecret(value: string): string {
  return crypto.createHash("sha256").update(value).digest("hex");
}

export function generateSessionToken(): string {
  return crypto.randomBytes(32).toString("hex");
}

export function isDevOtpPreviewEnabled(): boolean {
  return process.env.NODE_ENV === "development";
}
