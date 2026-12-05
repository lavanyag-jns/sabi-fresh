// PRD F-02, F-03, F-06, R2, R3, R4, R18
import { buildChatSystemPrompt } from "@/lib/prompts/chat-base";
import {
  generateChatReply,
  type ChatReplyRequest,
  type ChatReplyResult,
  type ChatTurn,
} from "./gemini";
import type { LabelledSource, SourceLabel } from "./types";

export const MIN_RELIABLE_SOURCES = 3;

const RELIABLE_LABELS = new Set<SourceLabel>([
  "Scholarly or official",
  "News or organisation",
]);

export type ModelRunner = (req: ChatReplyRequest) => Promise<ChatReplyResult>;

export type ComposedChatAnswer =
  | { ok: true; text: string; model: string; sourceChecked: false }
  | { ok: false; reason: "unconfigured" | "provider_error" };

export type ComposedCitedAnswer =
  | {
      ok: true;
      text: string;
      model: string;
      reliableCount: number;
      hasEnoughSources: boolean;
      noReliableSource: boolean;
      hadUnmappedCitations: boolean;
    }
  | { ok: false; reason: "unconfigured" | "provider_error" };

export function countReliableSources(sources: LabelledSource[]): number {
  return sources.filter((s) => RELIABLE_LABELS.has(s.label)).length;
}

export function stripUnmappedCitations(
  text: string,
  maxIndex: number
): { cleaned: string; hadUnmapped: boolean } {
  let hadUnmapped = false;
  const cleaned = text.replace(/\[(\d+)\]/g, (match, rawNum: string) => {
    const idx = Number.parseInt(rawNum, 10);
    if (idx >= 1 && idx <= maxIndex) return match;
    hadUnmapped = true;
    return "";
  });
  return { cleaned: cleaned.replace(/\s{2,}/g, " ").trim(), hadUnmapped };
}

function formatNumberedSources(sources: LabelledSource[]): string {
  return sources
    .map((s, i) => {
      const snippet = (s.sourceText ?? "")
        .replace(/<[^>]*>/g, " ")
        .slice(0, 600);
      return `[${i + 1}] ${s.title} (${s.authorsOrPublisher}, ${s.year}) [${s.label}]\n${snippet}`;
    })
    .join("\n\n");
}

export async function composeChatAnswer(
  messages: ChatTurn[],
  runModel: ModelRunner = generateChatReply
): Promise<ComposedChatAnswer> {
  const res = await runModel({
    systemInstruction: buildChatSystemPrompt(),
    messages,
  });
  if (!res.ok) return res;
  return { ok: true, text: res.text, model: res.model, sourceChecked: false };
}

function buildCitedPrompt(question: string, sources: LabelledSource[]): string {
  return [
    "Answer the student's question using only the numbered sources below.",
    "Attach [n] citations matching the source numbers. Never invent sources.",
    "",
    formatNumberedSources(sources),
    "",
    `Question: ${question}`,
  ].join("\n");
}

export async function composeCitedAnswer(
  question: string,
  sources: LabelledSource[],
  runModel: ModelRunner = generateChatReply
): Promise<ComposedCitedAnswer> {
  const reliableCount = countReliableSources(sources);
  if (reliableCount === 0) {
    return {
      ok: true,
      text: "",
      model: "none",
      reliableCount: 0,
      hasEnoughSources: false,
      noReliableSource: true,
      hadUnmappedCitations: false,
    };
  }

  const res = await runModel({
    systemInstruction: buildChatSystemPrompt(),
    messages: [{ role: "user", text: buildCitedPrompt(question, sources) }],
  });
  if (!res.ok) return res;

  const { cleaned, hadUnmapped } = stripUnmappedCitations(
    res.text,
    sources.length
  );
  return {
    ok: true,
    text: cleaned,
    model: res.model,
    reliableCount,
    hasEnoughSources: reliableCount >= MIN_RELIABLE_SOURCES,
    noReliableSource: false,
    hadUnmappedCitations: hadUnmapped,
  };
}
