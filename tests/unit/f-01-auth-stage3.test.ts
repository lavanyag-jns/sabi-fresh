import { describe, expect, it } from "vitest";
import nextConfig from "../../next.config";
import { POST as loginPost } from "@/app/api/auth/login/route";
import { POST as logoutPost } from "@/app/api/auth/logout/route";
import { POST as sendCodePost } from "@/app/api/auth/send-code/route";
import { POST as signupPost } from "@/app/api/auth/signup/route";
import { buildClearedSessionCookie, buildSessionCookie } from "@/lib/auth";
import { isSameOriginRequest } from "@/lib/request-security";

describe("F-01 Stage 3: CSRF origin guard, __Host- cookies, and security headers", () => {
  it("validates Origin and Sec-Fetch-Site headers against request host", () => {
    const sameOrigin = new Request("https://sabi.app/api/auth/login", {
      method: "POST",
      headers: {
        host: "sabi.app",
        origin: "https://sabi.app",
        "sec-fetch-site": "same-origin",
      },
    });
    expect(isSameOriginRequest(sameOrigin)).toBe(true);

    const badOrigin = new Request("https://sabi.app/api/auth/login", {
      method: "POST",
      headers: { host: "sabi.app", origin: "https://evil.example" },
    });
    expect(isSameOriginRequest(badOrigin)).toBe(false);

    const crossSite = new Request("https://sabi.app/api/auth/logout", {
      method: "POST",
      headers: { host: "sabi.app", "sec-fetch-site": "cross-site" },
    });
    expect(isSameOriginRequest(crossSite)).toBe(false);
  });

  it("blocks cross-origin POST requests across all mutating auth routes with 403 and no-store", async () => {
    const makeCrossOrigin = (path: string) =>
      new Request(`https://sabi.app${path}`, {
        method: "POST",
        headers: {
          host: "sabi.app",
          origin: "https://evil.example",
          "Content-Type": "application/json",
        },
        body: JSON.stringify({}),
      });

    for (const [handler, path] of [
      [sendCodePost, "/api/auth/send-code"],
      [loginPost, "/api/auth/login"],
      [signupPost, "/api/auth/signup"],
      [logoutPost, "/api/auth/logout"],
    ] as const) {
      const res = await handler(makeCrossOrigin(path));
      expect(res.status).toBe(403);
      expect(res.headers.get("cache-control")).toBe("no-store");
    }
  });

  it("uses __Host-sabi_session cookie prefix with Secure and Path=/ in production", () => {
    const env = process.env as Record<string, string | undefined>;
    const prev = env.NODE_ENV;
    try {
      env.NODE_ENV = "production";
      const cookie = buildSessionCookie("tok");
      expect(cookie.name).toBe("__Host-sabi_session");
      expect(cookie.secure).toBe(true);
      expect(cookie.httpOnly).toBe(true);
      expect(cookie.path).toBe("/");
      expect(buildClearedSessionCookie().name).toBe("__Host-sabi_session");
    } finally {
      env.NODE_ENV = prev;
    }
  });

  it("configures global security headers and no-store on /api/auth/* in next.config.ts", async () => {
    const rules = await nextConfig.headers?.();
    expect(rules).toBeDefined();
    const globalRule = rules?.find((r) => r.source === "/(.*)");
    const authRule = rules?.find((r) => r.source === "/api/auth/:path*");

    const map = new Map(globalRule?.headers.map((h) => [h.key, h.value]));
    expect(map.get("X-Frame-Options")).toBe("DENY");
    expect(map.get("X-Content-Type-Options")).toBe("nosniff");
    expect(map.get("Content-Security-Policy")).toContain(
      "frame-ancestors 'none'"
    );
    expect(map.get("Strict-Transport-Security")).toContain("max-age=");
    expect(authRule?.headers).toContainEqual({
      key: "Cache-Control",
      value: "no-store",
    });
  });
});
