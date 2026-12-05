import { beforeEach, describe, expect, it, vi } from "vitest";

const {
  cookiesGetMock,
  getSessionUserMock,
  checkRateLimitMock,
  composeChatAnswerMock,
} = vi.hoisted(() => ({
  cookiesGetMock: vi.fn(),
  getSessionUserMock: vi.fn(),
  checkRateLimitMock: vi.fn(),
  composeChatAnswerMock: vi.fn(),
}));

vi.mock("next/headers", () => ({
  cookies: vi.fn(async () => ({ get: cookiesGetMock })),
}));

vi.mock("@/lib/auth", () => ({
  getSessionCookieName: () => "sabi_session",
  getSessionUser: getSessionUserMock,
}));

vi.mock("@/lib/rate-limit", () => ({
  FIFTEEN_MIN_MS: 900_000,
  checkRateLimit: checkRateLimitMock,
  buildRateLimitHeaders: () => ({
    "Retry-After": "60",
    "Cache-Control": "no-store",
  }),
}));

vi.mock("@/lib/ai/composing", () => ({
  composeChatAnswer: composeChatAnswerMock,
}));

import { POST as chatPost } from "@/app/api/chat/route";

function makeChatReq(body: unknown, origin = "https://sabi.app") {
  return new Request("https://sabi.app/api/chat", {
    method: "POST",
    headers: {
      host: "sabi.app",
      origin,
      "Content-Type": "application/json",
    },
    body: JSON.stringify(body),
  });
}

describe("F-02 POST /api/chat route", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    cookiesGetMock.mockReturnValue({ value: "valid-token" });
    getSessionUserMock.mockResolvedValue({
      id: "user-1",
      contact: "student@uni.ng",
      contactType: "email",
    });
    checkRateLimitMock.mockResolvedValue({
      ok: true,
      limit: 20,
      remaining: 19,
      retryAfterSeconds: 0,
      resetEpochSeconds: 9999999999,
    });
  });

  it("blocks cross-origin requests with 403 and unauthenticated requests with 401", async () => {
    const csrfRes = await chatPost(
      makeChatReq(
        { messages: [{ role: "user", text: "Hi" }] },
        "https://evil.test"
      )
    );
    expect(csrfRes.status).toBe(403);

    cookiesGetMock.mockReturnValueOnce(undefined);
    const unauthRes = await chatPost(
      makeChatReq({ messages: [{ role: "user", text: "Hi" }] })
    );
    expect(unauthRes.status).toBe(401);
  });

  it("validates payload and enforces rate limit before calling Gemini", async () => {
    checkRateLimitMock.mockResolvedValueOnce({
      ok: false,
      limit: 20,
      remaining: 0,
      retryAfterSeconds: 60,
      resetEpochSeconds: 9999999999,
    });
    const limited = await chatPost(
      makeChatReq({ messages: [{ role: "user", text: "Hi" }] })
    );
    expect(limited.status).toBe(429);
    expect(composeChatAnswerMock).not.toHaveBeenCalled();

    const invalid = await chatPost(makeChatReq({ messages: [] }));
    expect(invalid.status).toBe(400);
    expect(composeChatAnswerMock).not.toHaveBeenCalled();
  });

  it("returns Gemini reply with sourceChecked=false and handles 503 provider failure", async () => {
    composeChatAnswerMock.mockResolvedValueOnce({
      ok: true,
      text: "Mitosis produces two identical cells.",
      model: "gemini-2.5-flash",
      sourceChecked: false,
    });

    const okRes = await chatPost(
      makeChatReq({ messages: [{ role: "user", text: "What is mitosis?" }] })
    );
    expect(okRes.status).toBe(200);
    expect(okRes.headers.get("cache-control")).toBe("no-store");
    expect(await okRes.json()).toEqual({
      reply: "Mitosis produces two identical cells.",
      model: "gemini-2.5-flash",
      sourceChecked: false,
    });

    composeChatAnswerMock.mockResolvedValueOnce({
      ok: false,
      reason: "provider_error",
    });
    const errRes = await chatPost(
      makeChatReq({ messages: [{ role: "user", text: "What is mitosis?" }] })
    );
    expect(errRes.status).toBe(503);
  });
});
