import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const {
  completionsCreateMock,
  openAiCtor,
  cookiesGetMock,
  getSessionUserMock,
  checkRateLimitMock,
} = vi.hoisted(() => {
  const create = vi.fn();
  const ctor = vi.fn(function OpenAIMock() {
    return { chat: { completions: { create } } };
  });
  return {
    completionsCreateMock: create,
    openAiCtor: ctor,
    cookiesGetMock: vi.fn(),
    getSessionUserMock: vi.fn(),
    checkRateLimitMock: vi.fn(),
  };
});

vi.mock("openai", () => ({ default: openAiCtor }));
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
vi.mock("@/lib/chat-history", async (orig) => {
  const actual = await orig<typeof import("@/lib/chat-history")>();
  return { ...actual, createOrAppendUserTurn: vi.fn(async () => "conv-test") };
});

import { POST as deepseekChatPost } from "@/app/api/chat/deepseek/route";
import {
  createDeepSeekClient,
  DEEPSEEK_TIMEOUT_MS,
  DEFAULT_DEEPSEEK_BASE_URL,
  DEFAULT_DEEPSEEK_MODEL,
  generateDeepSeekReply,
  getDeepSeekConfig,
  resetDeepSeekClientForTest,
  streamDeepSeekReply,
} from "@/lib/ai/deepseek";

function makeReq(body: unknown, origin = "https://sabi.app") {
  return new Request("https://sabi.app/api/chat/deepseek", {
    method: "POST",
    headers: { host: "sabi.app", origin, "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
}

describe("F-02 DeepSeek SDK client and POST /api/chat/deepseek route", () => {
  const env = process.env as Record<string, string | undefined>;
  const saved = {
    key: env.DEEPSEEK_API_KEY,
    base: env.DEEPSEEK_BASE_URL,
    model: env.DEEPSEEK_MODEL,
  };

  beforeEach(() => {
    vi.clearAllMocks();
    resetDeepSeekClientForTest();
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

  afterEach(() => {
    const restore = (k: string, v: string | undefined) => {
      if (v === undefined) delete env[k];
      else env[k] = v;
    };
    restore("DEEPSEEK_API_KEY", saved.key);
    restore("DEEPSEEK_BASE_URL", saved.base);
    restore("DEEPSEEK_MODEL", saved.model);
  });

  it("reads DeepSeek config with defaults and caches OpenAI client", () => {
    delete env.DEEPSEEK_API_KEY;
    expect(getDeepSeekConfig()).toBeNull();
    expect(() => createDeepSeekClient()).toThrow("DEEPSEEK_API_KEY");

    env.DEEPSEEK_API_KEY = "ds-test-key";
    delete env.DEEPSEEK_BASE_URL;
    delete env.DEEPSEEK_MODEL;
    expect(getDeepSeekConfig()).toEqual({
      apiKey: "ds-test-key",
      baseURL: DEFAULT_DEEPSEEK_BASE_URL,
      model: DEFAULT_DEEPSEEK_MODEL,
    });

    const c1 = createDeepSeekClient();
    const c2 = createDeepSeekClient();
    expect(c1).toBe(c2);
    expect(openAiCtor).toHaveBeenCalledWith({
      apiKey: "ds-test-key",
      baseURL: DEFAULT_DEEPSEEK_BASE_URL,
      timeout: DEEPSEEK_TIMEOUT_MS,
    });
  });

  it("generates and streams replies via the OpenAI SDK pointed at DeepSeek", async () => {
    env.DEEPSEEK_API_KEY = "ds-test-key";
    completionsCreateMock.mockResolvedValueOnce({
      choices: [{ message: { content: "Osmosis moves water." } }],
    });

    const res = await generateDeepSeekReply({
      systemInstruction: "Be clear.",
      messages: [{ role: "user", text: "What is osmosis?" }],
    });
    expect(res).toEqual({
      ok: true,
      text: "Osmosis moves water.",
      model: DEFAULT_DEEPSEEK_MODEL,
    });

    async function* fakeChunks() {
      yield { choices: [{ delta: { content: "Hello " } }] };
      yield { choices: [{ delta: {} }] };
      yield { choices: [{ delta: { content: "DeepSeek" } }] };
    }
    completionsCreateMock.mockResolvedValueOnce(fakeChunks());

    const parts: string[] = [];
    for await (const p of streamDeepSeekReply({
      systemInstruction: "Be clear.",
      messages: [{ role: "user", text: "Hi" }],
    })) {
      parts.push(p);
    }
    expect(parts.join("")).toBe("Hello DeepSeek");
  });

  it("enforces CSRF, auth, rate limit, validation, and streams sanitized text on /api/chat/deepseek", async () => {
    env.DEEPSEEK_API_KEY = "ds-test-key";
    expect(
      (
        await deepseekChatPost(
          makeReq(
            { messages: [{ role: "user", text: "Hi" }] },
            "https://evil.test"
          )
        )
      ).status
    ).toBe(403);

    cookiesGetMock.mockReturnValueOnce(undefined);
    expect(
      (
        await deepseekChatPost(
          makeReq({ messages: [{ role: "user", text: "Hi" }] })
        )
      ).status
    ).toBe(401);

    async function* fakeStream() {
      yield {
        choices: [
          { delta: { content: "# Inflation\n\nInflation — **rising " } },
        ],
      };
      yield { choices: [{ delta: { content: "prices**.\n* Higher costs" } }] };
    }
    completionsCreateMock.mockResolvedValueOnce(fakeStream());

    const okRes = await deepseekChatPost(
      makeReq({ messages: [{ role: "user", text: "Explain inflation" }] })
    );
    expect(okRes.status).toBe(200);
    expect(okRes.headers.get("cache-control")).toBe("no-store");
    const text = await okRes.text();
    expect(text).not.toContain("*");
    expect(text).not.toContain("\u2014");
    expect(text).toContain("__rising prices__");
    expect(text).toContain("- Higher costs");

    delete env.DEEPSEEK_API_KEY;
    expect(
      (
        await deepseekChatPost(
          makeReq({ messages: [{ role: "user", text: "Hi" }] })
        )
      ).status
    ).toBe(503);
  });
});
