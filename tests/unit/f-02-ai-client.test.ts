import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const { generateContentMock, generateContentStreamMock, googleGenAiCtor } =
  vi.hoisted(() => {
    const generateContent = vi.fn();
    const generateContentStream = vi.fn();
    const ctor = vi.fn(function GoogleGenAIMock() {
      return {
        models: {
          generateContent,
          generateContentStream,
        },
      };
    });
    return {
      generateContentMock: generateContent,
      generateContentStreamMock: generateContentStream,
      googleGenAiCtor: ctor,
    };
  });

vi.mock("@google/genai", () => ({
  GoogleGenAI: googleGenAiCtor,
}));

import {
  createGeminiClient,
  DEFAULT_GEMINI_MODEL,
  GEMINI_TIMEOUT_MS,
  generateChatReply,
  getGeminiConfig,
  resetGeminiClientForTest,
  streamChatReply,
} from "@/lib/ai/gemini";

describe("F-02 AI client (src/lib/ai/gemini.ts)", () => {
  const env = process.env as Record<string, string | undefined>;
  const savedKey = env.GEMINI_API_KEY;
  const savedModel = env.GEMINI_MODEL;

  beforeEach(() => {
    vi.clearAllMocks();
    resetGeminiClientForTest();
  });

  afterEach(() => {
    if (savedKey === undefined) delete env.GEMINI_API_KEY;
    else env.GEMINI_API_KEY = savedKey;
    if (savedModel === undefined) delete env.GEMINI_MODEL;
    else env.GEMINI_MODEL = savedModel;
  });

  it("trims config values and rejects blank API keys", () => {
    env.GEMINI_API_KEY = "   ";
    expect(getGeminiConfig()).toBeNull();

    env.GEMINI_API_KEY = "  fake-key-123  ";
    env.GEMINI_MODEL = "   ";
    expect(getGeminiConfig()).toEqual({
      apiKey: "fake-key-123",
      model: DEFAULT_GEMINI_MODEL,
    });
  });

  it("caches the client per API key, configures timeout, and recreates on key change", () => {
    delete env.GEMINI_API_KEY;
    expect(() => createGeminiClient()).toThrow("GEMINI_API_KEY");

    env.GEMINI_API_KEY = "key-one";
    const c1 = createGeminiClient();
    const c2 = createGeminiClient();
    expect(c1).toBe(c2);
    expect(googleGenAiCtor).toHaveBeenCalledTimes(1);
    expect(googleGenAiCtor).toHaveBeenCalledWith({
      apiKey: "key-one",
      httpOptions: { timeout: GEMINI_TIMEOUT_MS },
    });

    env.GEMINI_API_KEY = "key-two";
    const c3 = createGeminiClient();
    expect(c3).not.toBe(c1);
    expect(googleGenAiCtor).toHaveBeenCalledTimes(2);
  });

  it("forwards multi-turn history and maxOutputTokens, and rejects blank model replies", async () => {
    env.GEMINI_API_KEY = "key-one";
    env.GEMINI_MODEL = "gemini-2.5-flash";
    generateContentMock.mockResolvedValueOnce({ text: "  Answer text.  " });

    const res = await generateChatReply({
      systemInstruction: "Be concise.",
      maxOutputTokens: 256,
      messages: [
        { role: "user", text: "What is osmosis?" },
        { role: "model", text: "Movement of water." },
        { role: "user", text: "Give an example." },
      ],
    });
    expect(res).toEqual({
      ok: true,
      text: "Answer text.",
      model: "gemini-2.5-flash",
    });
    expect(generateContentMock).toHaveBeenCalledWith({
      model: "gemini-2.5-flash",
      contents: [
        { role: "user", parts: [{ text: "What is osmosis?" }] },
        { role: "model", parts: [{ text: "Movement of water." }] },
        { role: "user", parts: [{ text: "Give an example." }] },
      ],
      config: { systemInstruction: "Be concise.", maxOutputTokens: 256 },
    });

    generateContentMock.mockResolvedValueOnce({ text: "   " });
    const blank = await generateChatReply({
      systemInstruction: "Be concise.",
      messages: [{ role: "user", text: "Hello" }],
    });
    expect(blank).toEqual({ ok: false, reason: "provider_error" });
  });

  it("throws on streamChatReply when unconfigured and skips empty chunks when streaming", async () => {
    delete env.GEMINI_API_KEY;
    await expect(async () => {
      for await (const chunk of streamChatReply({
        systemInstruction: "Hi",
        messages: [{ role: "user", text: "Test" }],
      })) {
        void chunk;
      }
    }).rejects.toThrow("GEMINI_API_KEY");

    env.GEMINI_API_KEY = "key-one";
    env.GEMINI_MODEL = "gemini-2.5-flash";
    async function* mixedChunks() {
      yield { text: "" };
      yield { text: "Part 1 " };
      yield {};
      yield { text: "Part 2" };
    }
    generateContentStreamMock.mockResolvedValueOnce(mixedChunks());

    const collected: string[] = [];
    for await (const part of streamChatReply({
      systemInstruction: "Be brief.",
      maxOutputTokens: 128,
      messages: [{ role: "user", text: "Explain DNA." }],
    })) {
      collected.push(part);
    }
    expect(collected).toEqual(["Part 1 ", "Part 2"]);
    expect(generateContentStreamMock).toHaveBeenCalledWith({
      model: "gemini-2.5-flash",
      contents: [{ role: "user", parts: [{ text: "Explain DNA." }] }],
      config: { systemInstruction: "Be brief.", maxOutputTokens: 128 },
    });
  });
});
