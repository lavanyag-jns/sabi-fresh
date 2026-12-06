// PRD F-02
import {
  createGeminiClient,
  getGeminiClassifierModel,
  getGeminiConfig,
  type ChatTurn,
} from "./gemini";

export type RoutedProvider = "gemini" | "deepseek";
export type QuestionTier = "easy" | "complex";
export type ClassifierSource = "ai" | "heuristic";

export interface RouteDecision {
  provider: RoutedProvider;
  tier: QuestionTier;
  classifier?: ClassifierSource;
}

export interface ProviderAvailability {
  gemini: boolean;
  deepseek: boolean;
}

export const CLASSIFIER_TIMEOUT_MS = 4_000;

const CLASSIFIER_SYSTEM_PROMPT = [
  "You are a fast traffic controller for a Nigerian university study assistant.",
  "Classify the student's latest question as either 'easy' or 'complex'.",
  "easy: greetings, simple definitions, short facts, quick lists, basic summaries, or light clarifications.",
  "complex: multi-step math or science derivations, proofs, coding or debugging, deep legal or essay analysis, compare-and-contrast, research methodology, or nuanced multi-part reasoning.",
  "Reply with ONE single lowercase word only: easy or complex.",
].join(" ");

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

function parseClassifierTier(raw: string): QuestionTier | null {
  const clean = raw.trim().toLowerCase();
  if (clean.startsWith("complex")) return "complex";
  if (clean.startsWith("easy")) return "easy";
  return null;
}

function withTimeout<T>(promise: Promise<T>, ms: number): Promise<T> {
  return new Promise<T>((resolve, reject) => {
    const timer = setTimeout(() => reject(new Error("classifier_timeout")), ms);
    promise.then(
      (val) => {
        clearTimeout(timer);
        resolve(val);
      },
      (err: unknown) => {
        clearTimeout(timer);
        reject(err);
      }
    );
  });
}

export async function classifyQuestionWithAi(
  messages: ChatTurn[]
): Promise<RouteDecision | null> {
  const text = getLastUserText(messages);
  if (!text || !getGeminiConfig()) return null;

  try {
    const client = createGeminiClient();
    const res = await withTimeout(
      client.models.generateContent({
        model: getGeminiClassifierModel(),
        contents: [{ role: "user", parts: [{ text }] }],
        config: {
          systemInstruction: CLASSIFIER_SYSTEM_PROMPT,
          maxOutputTokens: 8,
          temperature: 0,
        },
      }),
      CLASSIFIER_TIMEOUT_MS
    );
    const tier = parseClassifierTier(res.text ?? "");
    if (!tier) return null;
    return {
      provider: tier === "complex" ? "deepseek" : "gemini",
      tier,
      classifier: "ai",
    };
  } catch {
    return null;
  }
}

function applyAvailability(
  decision: RouteDecision,
  availability: ProviderAvailability
): RouteDecision | null {
  if (decision.provider === "deepseek") {
    if (availability.deepseek) return decision;
    return availability.gemini ? { ...decision, provider: "gemini" } : null;
  }
  if (availability.gemini) return decision;
  return availability.deepseek ? { ...decision, provider: "deepseek" } : null;
}

export function resolveRoutedProvider(
  messages: ChatTurn[],
  availability: ProviderAvailability
): RouteDecision | null {
  return applyAvailability(classifyQuestion(messages), availability);
}

export async function resolveRoutedProviderAsync(
  messages: ChatTurn[],
  availability: ProviderAvailability
): Promise<RouteDecision | null> {
  if (!availability.gemini && !availability.deepseek) return null;
  if (availability.gemini && availability.deepseek) {
    const aiDecision = await classifyQuestionWithAi(messages);
    if (aiDecision) return aiDecision;
  }
  const fallback = {
    ...classifyQuestion(messages),
    classifier: "heuristic" as const,
  };
  return applyAvailability(fallback, availability);
}
