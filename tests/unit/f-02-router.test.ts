import { beforeEach, describe, expect, it, vi } from "vitest";

const {
  cookiesGetMock,
  getSessionUserMock,
  checkRateLimitMock,
  getGeminiConfigMock,
  streamChatReplyMock,
  getDeepSeekConfigMock,
  streamDeepSeekReplyMock,
} = vi.hoisted(() => ({
  cookiesGetMock: vi.fn(),
  getSessionUserMock: vi.fn(),
  checkRateLimitMock: vi.fn(),
  getGeminiConfigMock: vi.fn(),
  streamChatReplyMock: vi.fn(),
  getDeepSeekConfigMock: vi.fn(),
  streamDeepSeekReplyMock: vi.fn(),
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
vi.mock("@/lib/ai/gemini", () => ({
  getGeminiConfig: getGeminiConfigMock,
  streamChatReply: streamChatReplyMock,
}));
vi.mock("@/lib/ai/deepseek", () => ({
  getDeepSeekConfig: getDeepSeekConfigMock,
  streamDeepSeekReply: streamDeepSeekReplyMock,
}));

import { POST as autoChatPost } from "@/app/api/chat/auto/route";
import { classifyQuestion, resolveRoutedProvider } from "@/lib/ai/router";

function makeReq(body: unknown, origin = "https://sabi.app") {
  return new Request("https://sabi.app/api/chat/auto", {
    method: "POST",
    headers: { host: "sabi.app", origin, "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
}

describe("F-02 AI complexity router and POST /api/chat/auto", () => {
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
    getGeminiConfigMock.mockReturnValue({
      apiKey: "gem-key",
      model: "gemini-3.5-flash-lite",
    });
    getDeepSeekConfigMock.mockReturnValue({
      apiKey: "ds-key",
      baseURL: "https://api.deepseek.com",
      model: "deepseek-chat",
    });
  });

  it("routes easy questions to Gemini and complex questions to DeepSeek", () => {
    expect(
      classifyQuestion([{ role: "user", text: "What is osmosis?" }])
    ).toEqual({ provider: "gemini", tier: "easy" });

    expect(
      classifyQuestion([
        { role: "user", text: "List the main causes of inflation in Nigeria." },
      ])
    ).toEqual({ provider: "gemini", tier: "easy" });

    expect(
      classifyQuestion([
        {
          role: "user",
          text: "Derive the differential equation for damped harmonic motion.",
        },
      ])
    ).toEqual({ provider: "deepseek", tier: "complex" });

    expect(
      classifyQuestion([
        {
          role: "user",
          text: "Compare and contrast constitutional law and jurisprudence in Nigeria.",
        },
      ])
    ).toEqual({ provider: "deepseek", tier: "complex" });

    expect(
      resolveRoutedProvider([{ role: "user", text: "Prove Pythagoras." }], {
        gemini: true,
        deepseek: false,
      })
    ).toEqual({ provider: "gemini", tier: "complex" });

    expect(
      resolveRoutedProvider([{ role: "user", text: "What is DNA?" }], {
        gemini: false,
        deepseek: false,
      })
    ).toBeNull();
  });

  it("streams easy prompts via Gemini and complex prompts via DeepSeek with route headers", async () => {
    async function* geminiStream() {
      yield "Osmosis moves water.";
    }
    streamChatReplyMock.mockReturnValueOnce(geminiStream());

    const easyRes = await autoChatPost(
      makeReq({ messages: [{ role: "user", text: "What is osmosis?" }] })
    );
    expect(easyRes.status).toBe(200);
    expect(easyRes.headers.get("X-Sabi-Provider")).toBe("gemini");
    expect(easyRes.headers.get("X-Sabi-Route-Tier")).toBe("easy");
    expect(await easyRes.text()).toBe("Osmosis moves water.");
    expect(streamChatReplyMock).toHaveBeenCalledTimes(1);
    expect(streamDeepSeekReplyMock).not.toHaveBeenCalled();

    async function* deepSeekStream() {
      yield "Step 1: Set up the integral.";
    }
    streamDeepSeekReplyMock.mockReturnValueOnce(deepSeekStream());

    const hardRes = await autoChatPost(
      makeReq({
        messages: [
          {
            role: "user",
            text: "Derive and prove the integral for work done in thermodynamics.",
          },
        ],
      })
    );
    expect(hardRes.status).toBe(200);
    expect(hardRes.headers.get("X-Sabi-Provider")).toBe("deepseek");
    expect(hardRes.headers.get("X-Sabi-Route-Tier")).toBe("complex");
    expect(await hardRes.text()).toBe("Step 1: Set up the integral.");
    expect(streamDeepSeekReplyMock).toHaveBeenCalledTimes(1);
  });
});
