import { authContent } from "@/content/auth";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const EMAIL_INTENT_RE = /[a-zA-Z@]/;
const PHONE_RE = /^\+?[0-9]{7,15}$/;
const CODE_RE = /^[0-9]{6}$/;

export function isValidContact(raw: string): boolean {
  const trimmed = raw.trim();
  if (!trimmed) return false;
  if (trimmed.includes("@")) return EMAIL_RE.test(trimmed.toLowerCase());
  return PHONE_RE.test(trimmed.replace(/[\s()-]/g, ""));
}

export function shouldShowEmailError(raw: string): boolean {
  const trimmed = raw.trim();
  if (!trimmed || !EMAIL_INTENT_RE.test(trimmed)) return false;
  return !EMAIL_RE.test(trimmed.toLowerCase());
}

export function isValidCode(raw: string): boolean {
  return CODE_RE.test(raw.trim());
}

export interface AuthUser {
  id: string;
  contact: string;
  contactType: string;
}

export interface SendCodeResult {
  ok: boolean;
  message: string;
  devCode?: string;
}

export interface AuthSubmitResult {
  ok: boolean;
  user?: AuthUser;
  error?: string;
}

export async function fetchMe(): Promise<AuthUser | null> {
  try {
    const res = await fetch("/api/auth/me");
    if (!res.ok) return null;
    const data = (await res.json()) as { user?: AuthUser | null };
    return data.user ?? null;
  } catch {
    return null;
  }
}

export async function postSendCode(contact: string): Promise<SendCodeResult> {
  try {
    const res = await fetch("/api/auth/send-code", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ contact }),
    });
    const data = (await res.json()) as {
      message?: string;
      devCode?: string;
      error?: string;
    };
    if (!res.ok) {
      return { ok: false, message: data.error ?? authContent.serverError };
    }
    return {
      ok: true,
      message: data.message ?? authContent.codeSentNotice,
      devCode: data.devCode,
    };
  } catch {
    return { ok: false, message: authContent.serverError };
  }
}

export async function postAuth(
  endpoint: "/api/auth/signup" | "/api/auth/login",
  payload: Record<string, unknown>
): Promise<AuthSubmitResult> {
  try {
    const res = await fetch(endpoint, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    const data = (await res.json()) as { user?: AuthUser; error?: string };
    if (!res.ok) {
      return { ok: false, error: data.error ?? authContent.serverError };
    }
    return { ok: true, user: data.user };
  } catch {
    return { ok: false, error: authContent.serverError };
  }
}

export async function postLogout(): Promise<void> {
  await fetch("/api/auth/logout", { method: "POST" });
}
