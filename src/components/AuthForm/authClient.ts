import { authContent } from "@/content/auth";
export {
  isValidCode,
  isValidContact,
  shouldShowEmailError,
} from "@/lib/auth-schemas";

export interface AuthUser {
  id: string;
  contact: string;
  contactType: string;
}

export interface SendCodeResult {
  ok: boolean;
  message: string;
  devCode?: string;
  expiresInSeconds?: number;
  retryAfterSeconds?: number;
}

export interface AuthSubmitResult {
  ok: boolean;
  user?: AuthUser;
  error?: string;
  retryAfterSeconds?: number;
}

function parseRetryAfter(res: Response): number | undefined {
  if (res.status !== 429) return undefined;
  const raw = res.headers.get("retry-after");
  const parsed = raw ? Number.parseInt(raw, 10) : Number.NaN;
  return Number.isFinite(parsed) && parsed > 0 ? parsed : undefined;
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

export async function postSendCode(
  contact: string,
  purpose: "login" | "signup"
): Promise<SendCodeResult> {
  try {
    const res = await fetch("/api/auth/send-code", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ contact, purpose }),
    });
    const data = (await res.json()) as {
      message?: string;
      devCode?: string;
      expiresInSeconds?: number;
      error?: string;
    };
    if (!res.ok) {
      return {
        ok: false,
        message: data.error ?? authContent.serverError,
        retryAfterSeconds: parseRetryAfter(res),
      };
    }
    return {
      ok: true,
      message: data.message ?? authContent.codeSentNotice,
      devCode: data.devCode,
      expiresInSeconds: data.expiresInSeconds,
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
      return {
        ok: false,
        error: data.error ?? authContent.serverError,
        retryAfterSeconds: parseRetryAfter(res),
      };
    }
    return { ok: true, user: data.user };
  } catch {
    return { ok: false, error: authContent.serverError };
  }
}

export async function postLogout(): Promise<void> {
  await fetch("/api/auth/logout", { method: "POST" });
}

export function normalizeField(value: string): string {
  return value.trim().toLowerCase();
}

export function formatCodeNotice(message: string, devCode?: string): string {
  return devCode
    ? `${message} ${authContent.devCodePrefix} ${devCode}`
    : message;
}
