// PRD F-02
import OpenAI from "openai";
import type { ChatCompletionMessageParam } from "openai/resources/chat/completions";
import type { ChatReplyRequest, ChatReplyResult, ChatTurn } from "./gemini";

export const DEFAULT_DEEPSEEK_BASE_URL = "https://api.deepseek.com";
export const DEFAULT_DEEPSEEK_MODEL = "deepseek-v4-pro";
export const DEEPSEEK_TIMEOUT_MS = 25_000;

export interface DeepSeekConfig {
  apiKey: string;
  baseURL: string;
  model: string;
}

let cachedClient: { cacheKey: string; client: OpenAI } | null = null;

export function getDeepSeekConfig(): DeepSeekConfig | null {
  const apiKey = process.env.DEEPSEEK_API_KEY?.trim() ?? "";
  if (!apiKey) return null;
  const baseURL =
    process.env.DEEPSEEK_BASE_URL?.trim() || DEFAULT_DEEPSEEK_BASE_URL;
  const model = process.env.DEEPSEEK_MODEL?.trim() || DEFAULT_DEEPSEEK_MODEL;
  return { apiKey, baseURL, model };
}

export function createDeepSeekClient(): OpenAI {
  const cfg = getDeepSeekConfig();
  if (!cfg) {
    throw new Error("DEEPSEEK_API_KEY is not configured");
  }
  const cacheKey = `${cfg.apiKey}|${cfg.baseURL}`;
  if (cachedClient && cachedClient.cacheKey === cacheKey) {
    return cachedClient.client;
  }
  const client = new OpenAI({
    apiKey: cfg.apiKey,
    baseURL: cfg.baseURL,
    timeout: DEEPSEEK_TIMEOUT_MS,
  });
  cachedClient = { cacheKey, client };
  return client;
}

function toOpenAiMessages(
  systemInstruction: string,
  messages: ChatTurn[]
): ChatCompletionMessageParam[] {
  return [
    { role: "system", content: systemInstruction },
    ...messages.map((turn) => ({
      role: (turn.role === "model" ? "assistant" : "user") as
        "assistant" | "user",
      content: turn.text,
    })),
  ];
}

export async function generateDeepSeekReply(
  req: ChatReplyRequest
): Promise<ChatReplyResult> {
  const cfg = getDeepSeekConfig();
  if (!cfg) return { ok: false, reason: "unconfigured" };

  try {
    const client = createDeepSeekClient();
    const completion = await client.chat.completions.create({
      model: cfg.model,
      messages: toOpenAiMessages(req.systemInstruction, req.messages),
      max_tokens: req.maxOutputTokens,
    });
    const text = completion.choices[0]?.message?.content?.trim() ?? "";
    if (!text) return { ok: false, reason: "provider_error" };
    return { ok: true, text, model: cfg.model };
  } catch {
    return { ok: false, reason: "provider_error" };
  }
}

export async function* streamDeepSeekReply(
  req: ChatReplyRequest
): AsyncGenerator<string> {
  const cfg = getDeepSeekConfig();
  if (!cfg) throw new Error("DEEPSEEK_API_KEY is not configured");

  const client = createDeepSeekClient();
  const stream = await client.chat.completions.create({
    model: cfg.model,
    messages: toOpenAiMessages(req.systemInstruction, req.messages),
    max_tokens: req.maxOutputTokens,
    stream: true,
  });
  for await (const chunk of stream) {
    const delta = chunk.choices[0]?.delta?.content;
    if (delta) yield delta;
  }
}

export function resetDeepSeekClientForTest(): void {
  cachedClient = null;
}
