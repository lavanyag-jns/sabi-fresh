// PRD F-02
import type { ChatTurn } from "./gemini";

export type RoutedProvider = "gemini" | "deepseek";
export type QuestionTier = "easy" | "complex";

export interface RouteDecision {
  provider: RoutedProvider;
  tier: QuestionTier;
}

export interface ProviderAvailability {
  gemini: boolean;
  deepseek: boolean;
}

const COMPLEX_TERMS_RE =
  /\b(prove|derive|derivation|compare and contrast|critically|evaluate|synthesize|algorithm|implement|debug|optimize|differential|integral|eigenvalue|stoichiometry|thermodynamics|jurisprudence|constitutional|case law|literature review|research proposal|methodology|thesis|essay|time complexity|big o|proof)\b/i;

const CODE_OR_MATH_RE =
  /```|[{};]|=>|\b(function|class|SELECT|JOIN|async|await)\b|[∫∑√^]|(\b[a-z]\s*=\s*[^=\s])/i;

const MULTI_PART_RE = /(^|\n)\s*(\d+[.)]|[a-d]\))\s+/i;

function getLastUserText(messages: ChatTurn[]): string {
  for (let i = messages.length - 1; i >= 0; i -= 1) {
    if (messages[i].role === "user") return messages[i].text.trim();
  }
  return "";
}

function isLongQuestion(text: string): boolean {
  return text.length >= 140 || text.split(/\s+/).length >= 25;
}

function isMultiPart(text: string): boolean {
  const questionMarks = text.match(/\?/g)?.length ?? 0;
  return questionMarks >= 2 || MULTI_PART_RE.test(text);
}

export function scoreQuestionComplexity(messages: ChatTurn[]): number {
  const text = getLastUserText(messages);
  if (!text) return 0;

  let score = 0;
  if (COMPLEX_TERMS_RE.test(text)) score += 2;
  if (CODE_OR_MATH_RE.test(text)) score += 2;
  if (isLongQuestion(text)) score += 1;
  if (isMultiPart(text)) score += 1;
  if (messages.length >= 6) score += 1;
  return score;
}

export function classifyQuestion(messages: ChatTurn[]): RouteDecision {
  const tier: QuestionTier =
    scoreQuestionComplexity(messages) >= 2 ? "complex" : "easy";
  const provider: RoutedProvider = tier === "complex" ? "deepseek" : "gemini";
  return { provider, tier };
}

export function resolveRoutedProvider(
  messages: ChatTurn[],
  availability: ProviderAvailability
): RouteDecision | null {
  const decision = classifyQuestion(messages);
  if (decision.provider === "deepseek") {
    if (availability.deepseek) return decision;
    return availability.gemini
      ? { provider: "gemini", tier: decision.tier }
      : null;
  }
  if (availability.gemini) return decision;
  return availability.deepseek
    ? { provider: "deepseek", tier: decision.tier }
    : null;
}
