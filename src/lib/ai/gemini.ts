// PRD F-02
import { GoogleGenAI, type Content } from "@google/genai";

export const DEFAULT_GEMINI_MODEL = "gemini-3.5-flash-lite";
export const DEFAULT_GEMINI_CLASSIFIER_MODEL = "gemini-3.1-flash-lite";
export const GEMINI_TIMEOUT_MS = 25_000;

export interface GeminiConfig {
  apiKey: string;
  model: string;
}

export interface ChatTurn {
  role: "user" | "model";
  text: string;
}

export interface ChatReplyRequest {
  systemInstruction: string;
  messages: ChatTurn[];
  maxOutputTokens?: number;
}

export type ChatReplyResult =
  | { ok: true; text: string; model: string }
  | { ok: false; reason: "unconfigured" | "provider_error" };

let cachedClient: { apiKey: string; client: GoogleGenAI } | null = null;

export function getGeminiConfig(): GeminiConfig | null {
  const apiKey = process.env.GEMINI_API_KEY?.trim() ?? "";
  if (!apiKey) return null;
  const model = process.env.GEMINI_MODEL?.trim() || DEFAULT_GEMINI_MODEL;
  return { apiKey, model };
}

export function getGeminiClassifierModel(): string {
  return (
    process.env.GEMINI_CLASSIFIER_MODEL?.trim() ||
    DEFAULT_GEMINI_CLASSIFIER_MODEL
  );
}

export function createGeminiClient(): GoogleGenAI {
  const cfg = getGeminiConfig();
  if (!cfg) {
    throw new Error("GEMINI_API_KEY is not configured");
  }
  if (cachedClient && cachedClient.apiKey === cfg.apiKey) {
    return cachedClient.client;
  }
  const client = new GoogleGenAI({
    apiKey: cfg.apiKey,
    httpOptions: { timeout: GEMINI_TIMEOUT_MS },
  });
  cachedClient = { apiKey: cfg.apiKey, client };
  return client;
}

function toGeminiContents(messages: ChatTurn[]): Content[] {
  return messages.map((turn) => ({
    role: turn.role,
    parts: [{ text: turn.text }],
  }));
}

export async function generateChatReply(
  req: ChatReplyRequest
): Promise<ChatReplyResult> {
  const cfg = getGeminiConfig();
  if (!cfg) return { ok: false, reason: "unconfigured" };
  const client = createGeminiClient();

  try {
    const response = await client.models.generateContent({
      model: cfg.model,
      contents: toGeminiContents(req.messages),
      config: {
        systemInstruction: req.systemInstruction,
        maxOutputTokens: req.maxOutputTokens,
      },
    });
    const text = response.text?.trim() ?? "";
    if (!text) return { ok: false, reason: "provider_error" };
    return { ok: true, text, model: cfg.model };
  } catch {
    return { ok: false, reason: "provider_error" };
  }
}

export async function* streamChatReply(
  req: ChatReplyRequest
): AsyncGenerator<string> {
  const cfg = getGeminiConfig();
  if (!cfg) throw new Error("GEMINI_API_KEY is not configured");
  const client = createGeminiClient();

  const stream = await client.models.generateContentStream({
    model: cfg.model,
    contents: toGeminiContents(req.messages),
    config: {
      systemInstruction: req.systemInstruction,
      maxOutputTokens: req.maxOutputTokens,
    },
  });
  for await (const chunk of stream) {
    if (chunk.text) yield chunk.text;
  }
}

export function resetGeminiClientForTest(): void {
  cachedClient = null;
}
