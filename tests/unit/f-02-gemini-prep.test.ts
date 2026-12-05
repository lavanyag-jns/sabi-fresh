import fs from "node:fs";
import path from "node:path";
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
  DEFAULT_GEMINI_FALLBACK_MODEL,
  DEFAULT_GEMINI_MODEL,
  generateChatReply,
  getGeminiConfig,
  resetGeminiClientForTest,
  streamChatReply,
} from "@/lib/ai/gemini";
import {
  buildChatSystemPrompt,
  CHAT_BASE_RULE_IDS,
} from "@/lib/prompts/chat-base";

describe("F-02 Gemini SDK prep and base chat prompt", () => {
  const env = process.env as Record<string, string | undefined>;
  const savedKey = env.GEMINI_API_KEY;
  const savedModel = env.GEMINI_MODEL;

  beforeEach(() => {
    vi.clearAllMocks();
    resetGeminiClientForTest();
  });

  afterEach(() => {
    env.GEMINI_API_KEY = savedKey;
    env.GEMINI_MODEL = savedModel;
  });

  it("reads GEMINI_API_KEY and defaults GEMINI_MODEL to gemini-3.5-flash-lite", () => {
    delete env.GEMINI_API_KEY;
    delete env.GEMINI_MODEL;
    expect(getGeminiConfig()).toBeNull();

    env.GEMINI_API_KEY = "fake-test-key";
    delete env.GEMINI_FALLBACK_MODEL;
    expect(getGeminiConfig()).toEqual({
      apiKey: "fake-test-key",
      model: DEFAULT_GEMINI_MODEL,
      fallbackModel: DEFAULT_GEMINI_FALLBACK_MODEL,
    });

    env.GEMINI_MODEL = "gemini-2.5-pro";
    expect(getGeminiConfig()?.model).toBe("gemini-2.5-pro");
  });

  it("returns unconfigured when key is missing and handles mocked replies and errors safely", async () => {
    delete env.GEMINI_API_KEY;
    const unconf = await generateChatReply({
      systemInstruction: buildChatSystemPrompt(),
      messages: [{ role: "user", text: "What is mitosis?" }],
    });
    expect(unconf).toEqual({ ok: false, reason: "unconfigured" });
    expect(generateContentMock).not.toHaveBeenCalled();

    env.GEMINI_API_KEY = "fake-test-key";
    env.GEMINI_MODEL = "gemini-3.5-flash-lite";
    generateContentMock.mockResolvedValueOnce({
      text: "Mitosis is cell division.",
    });

    const ok = await generateChatReply({
      systemInstruction: buildChatSystemPrompt(),
      messages: [{ role: "user", text: "What is mitosis?" }],
    });
    expect(ok).toEqual({
      ok: true,
      text: "Mitosis is cell division.",
      model: "gemini-3.5-flash-lite",
    });

    generateContentMock.mockRejectedValueOnce(new Error("network down"));
    const failed = await generateChatReply({
      systemInstruction: buildChatSystemPrompt(),
      messages: [{ role: "user", text: "What is mitosis?" }],
    });
    expect(failed).toEqual({ ok: false, reason: "provider_error" });
  });

  it("streams text chunks from generateContentStream", async () => {
    env.GEMINI_API_KEY = "fake-test-key";
    env.GEMINI_MODEL = "gemini-2.5-flash";
    async function* fakeChunks() {
      yield { text: "Hello " };
      yield { text: "student!" };
    }
    generateContentStreamMock.mockResolvedValueOnce(fakeChunks());

    const parts: string[] = [];
    for await (const part of streamChatReply({
      systemInstruction: buildChatSystemPrompt(),
      messages: [{ role: "user", text: "Hi" }],
    })) {
      parts.push(part);
    }
    expect(parts.join("")).toBe("Hello student!");
  });

  it("verifies every rule ID in chat-base.ts header exists in PRD §3.3", () => {
    const prd = fs.readFileSync(
      path.join(process.cwd(), "docs", "PRD.md"),
      "utf8"
    );
    const promptFile = fs.readFileSync(
      path.join(process.cwd(), "src", "lib", "prompts", "chat-base.ts"),
      "utf8"
    );
    const headerLine = promptFile.split("\n")[0] ?? "";
    expect(headerLine).toContain("// PRD");

    for (const ruleId of CHAT_BASE_RULE_IDS) {
      expect(headerLine).toContain(ruleId);
      expect(prd).toContain(`| ${ruleId} |`);
    }

    const base = buildChatSystemPrompt();
    expect(base).toContain("friendly Nigerian university professor");
    expect(base).toContain("10-year-old");
    expect(base).toContain("100L through 600L");

    const withProfile = buildChatSystemPrompt({
      university: "UNILAG",
      level: "200L",
      course: "Biochemistry",
    });
    expect(withProfile).toContain("University: UNILAG");
    expect(withProfile).toContain("Year level: 200L");
    expect(withProfile).toContain("Course: Biochemistry");
  });
});
