import crypto from "node:crypto";
import { isIP } from "node:net";

function stripPortAndBrackets(raw: string): string {
  const trimmed = raw.trim();
  if (trimmed.startsWith("[")) {
    const end = trimmed.indexOf("]");
    return end > 0 ? trimmed.slice(1, end) : trimmed;
  }
  const parts = trimmed.split(":");
  if (parts.length === 2 && /^\d+$/.test(parts[1])) {
    return parts[0];
  }
  return trimmed;
}

export function normalizeIp(raw: string): string | null {
  const cleaned = stripPortAndBrackets(raw).toLowerCase();
  const mapped = cleaned.startsWith("::ffff:") ? cleaned.slice(7) : cleaned;
  return isIP(mapped) !== 0 ? mapped : null;
}

function readVercelIp(request: Request): string | null {
  const vercelIp = request.headers.get("x-vercel-forwarded-for");
  if (vercelIp) {
    const first = normalizeIp(vercelIp.split(",")[0] ?? "");
    if (first) return first;
  }
  const realIp = request.headers.get("x-real-ip");
  return realIp ? normalizeIp(realIp) : null;
}

function readTrustedProxyIp(request: Request): string | null {
  const realIp = request.headers.get("x-real-ip");
  if (realIp) {
    const normalized = normalizeIp(realIp);
    if (normalized) return normalized;
  }
  const forwarded = request.headers.get("x-forwarded-for");
  if (!forwarded) return null;
  const hops = forwarded
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean);
  const trustedHop = hops[hops.length - 1];
  return trustedHop ? normalizeIp(trustedHop) : null;
}

function readVerifiedHeaderIp(request: Request): string | null {
  if (process.env.VERCEL === "1") return readVercelIp(request);
  if (process.env.TRUST_PROXY_HEADERS === "true") {
    return readTrustedProxyIp(request);
  }
  return null;
}

function buildFallbackKey(request: Request): string {
  const ua = request.headers.get("user-agent")?.trim() ?? "";
  const lang = request.headers.get("accept-language")?.trim() ?? "";
  const host = request.headers.get("host")?.trim() ?? "";
  const digest = crypto
    .createHash("sha256")
    .update(`${ua}|${lang}|${host}`)
    .digest("hex")
    .slice(0, 16);
  return `anon:${digest}`;
}

export function getClientIpKey(request: Request): string {
  const verified = readVerifiedHeaderIp(request);
  return verified ?? buildFallbackKey(request);
}
