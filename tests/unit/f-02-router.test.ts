import { beforeEach, describe, expect, it, vi } from "vitest";

const {
  cookiesGetMock,
  getSessionUserMock,
  checkRateLimitMock,
  getGeminiConfigMock,
  getGeminiClassifierModelMock,
  classifierGenerateMock,
  streamChatReplyMock,
  getDeepSeekConfigMock,
  streamDeepSeekReplyMock,
} = vi.hoisted(() => ({
  cookiesGetMock: vi.fn(),
  getSessionUserMock: vi.fn(),
  checkRateLimitMock: vi.fn(),
  getGeminiConfigMock: vi.fn(),
  getGeminiClassifierModelMock: vi.fn(),
  classifierGenerateMock: vi.fn(),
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
  getGeminiClassifierModel: getGeminiClassifierModelMock,
  createGeminiClient: () => ({
    models: { generateContent: classifierGenerateMock },
  }),
  streamChatReply: streamChatReplyMock,
}));
vi.mock("@/lib/ai/deepseek", () => ({
  getDeepSeekConfig: getDeepSeekConfigMock,
  streamDeepSeekReply: streamDeepSeekReplyMock,
}));
vi.mock("@/lib/chat-history", async (orig) => {
  const actual = await orig<typeof import("@/lib/chat-history")>();
  return { ...actual, createOrAppendUserTurn: vi.fn(async () => "conv-test") };
});

import { POST as autoChatPost } from "@/app/api/chat/auto/route";
import {
  classifyQuestion,
  classifyQuestionWithAi,
  resolveRoutedProvider,
  resolveRoutedProviderAsync,
} from "@/lib/ai/router";

function makeReq(body: unknown, origin = "https://sabi.app") {
  return new Request("https://sabi.app/api/chat/auto", {
    method: "POST",
    headers: { host: "sabi.app", origin, "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
}

describe("F-02 AI complexity router (Gemini 3.1 classifier) and POST /api/chat/auto", () => {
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
    getGeminiClassifierModelMock.mockReturnValue("gemini-3.1-flash-lite");
    getDeepSeekConfigMock.mockReturnValue({
      apiKey: "ds-key",
      baseURL: "https://api.deepseek.com",
      model: "deepseek-v4-pro",
    });
  });

  it("classifies semantically with gemini-3.1-flash-lite and falls back to heuristic on error", async () => {
    classifierGenerateMock.mockResolvedValueOnce({ text: "complex\n" });
    const aiComplex = await classifyQuestionWithAi([
      {
        role: "user",
        text: "Why does quantum entanglement not violate relativity?",
      },
    ]);
    expect(aiComplex).toEqual({
      provider: "deepseek",
      tier: "complex",
      classifier: "ai",
    });
    expect(classifierGenerateMock).toHaveBeenCalledWith(
      expect.objectContaining({ model: "gemini-3.1-flash-lite" })
    );

    classifierGenerateMock.mockResolvedValueOnce({ text: "easy" });
    const aiEasy = await classifyQuestionWithAi([
      { role: "user", text: "What is an essay?" },
    ]);
    expect(aiEasy).toEqual({
      provider: "gemini",
      tier: "easy",
      classifier: "ai",
    });

    classifierGenerateMock.mockRejectedValueOnce(new Error("classifier down"));
    const fallback = await resolveRoutedProviderAsync(
      [{ role: "user", text: "Prove Pythagoras theorem." }],
      { gemini: true, deepseek: true }
    );
    expect(fallback).toEqual({
      provider: "deepseek",
      tier: "complex",
      classifier: "heuristic",
    });
  });

  it("keeps deterministic heuristic and availability fallback intact", () => {
    expect(
      classifyQuestion([{ role: "user", text: "What is osmosis?" }])
    ).toEqual({ provider: "gemini", tier: "easy" });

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

  it("routes POST /api/chat/auto using gemini-3.1-flash-lite and sets X-Sabi-Classifier header", async () => {
    classifierGenerateMock.mockResolvedValueOnce({ text: "easy" });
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
    expect(easyRes.headers.get("X-Sabi-Classifier")).toBe("ai");
    expect(await easyRes.text()).toBe("Osmosis moves water.");

    classifierGenerateMock.mockResolvedValueOnce({ text: "complex" });
    async function* deepSeekStream() {
      yield "Quantum entanglement cannot transmit information faster than light.";
    }
    streamDeepSeekReplyMock.mockReturnValueOnce(deepSeekStream());

    const hardRes = await autoChatPost(
      makeReq({
        messages: [
          {
            role: "user",
            text: "Why does quantum entanglement not break relativity?",
          },
        ],
      })
    );
    expect(hardRes.status).toBe(200);
    expect(hardRes.headers.get("X-Sabi-Provider")).toBe("deepseek");
    expect(hardRes.headers.get("X-Sabi-Route-Tier")).toBe("complex");
    expect(hardRes.headers.get("X-Sabi-Classifier")).toBe("ai");
    expect(await hardRes.text()).toContain("faster than light");
  });

  it("falls back to the other configured provider instead of returning 503 when primary fails", async () => {
    classifierGenerateMock.mockResolvedValueOnce({ text: "complex" });
    streamDeepSeekReplyMock.mockImplementationOnce(async function* () {
      throw new Error("402 insufficient balance");
    });
    async function* geminiFallbackStream() {
      yield "Gemini backup answered.";
    }
    streamChatReplyMock.mockReturnValueOnce(geminiFallbackStream());

    const res = await autoChatPost(
      makeReq({
        messages: [{ role: "user", text: "Derive the Schrödinger equation." }],
      })
    );
    expect(res.status).toBe(200);
    expect(res.headers.get("X-Sabi-Provider")).toBe("gemini");
    expect(await res.text()).toBe("Gemini backup answered.");
  });
});
