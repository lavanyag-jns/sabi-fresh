// PRD F-02, F-08, R18
import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { dashboardContent } from "@/content/dashboard";
import { getDeepSeekConfig, streamDeepSeekReply } from "@/lib/ai/deepseek";
import { getGeminiConfig, streamChatReply } from "@/lib/ai/gemini";
import {
  resolveRoutedProviderAsync,
  type RouteDecision,
} from "@/lib/ai/router";
import { getSessionCookieName, getSessionUser } from "@/lib/auth";
import {
  createOrAppendUserTurn,
  createPersistedSanitizedStream,
} from "@/lib/chat-history";
import { chatRequestSchema, type ChatRequestBody } from "@/lib/chat-schemas";
import { buildChatSystemPrompt } from "@/lib/prompts/chat-base";
import {
  buildRateLimitHeaders,
  checkRateLimit,
  FIFTEEN_MIN_MS,
} from "@/lib/rate-limit";
import {
  forbiddenOriginResponse,
  isSameOriginRequest,
  NO_STORE_HEADERS,
} from "@/lib/request-security";

const CHAT_RATE_LIMIT = 20;

async function parseChatBody(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return null;
  }
  const parsed = chatRequestSchema.safeParse(body);
  return parsed.success ? parsed.data : null;
}

async function getAuthenticatedUserId(): Promise<string | null> {
  const cookieStore = await cookies();
  const token = cookieStore.get(getSessionCookieName())?.value;
  const user = token ? await getSessionUser(token) : null;
  return user?.id ?? null;
}

function jsonError(error: string, status: number) {
  return NextResponse.json({ error }, { status, headers: NO_STORE_HEADERS });
}

async function openProviderStream(
  data: ChatRequestBody,
  provider: "gemini" | "deepseek"
) {
  const req = {
    systemInstruction: buildChatSystemPrompt(),
    messages: data.messages,
  };
  const gen =
    provider === "deepseek" ? streamDeepSeekReply(req) : streamChatReply(req);
  const first = await gen.next();
  if (first.done) throw new Error("empty_provider_stream");
  return { firstValue: first.value, gen, provider };
}

async function openWithCrossProviderFallback(
  data: ChatRequestBody,
  decision: RouteDecision
) {
  try {
    return await openProviderStream(data, decision.provider);
  } catch (err) {
    const alt = decision.provider === "deepseek" ? "gemini" : "deepseek";
    const altAvailable =
      alt === "deepseek"
        ? Boolean(getDeepSeekConfig())
        : Boolean(getGeminiConfig());
    if (!altAvailable) throw err;
    return openProviderStream(data, alt);
  }
}

async function buildAutoStreamResponse(
  data: ChatRequestBody,
  decision: RouteDecision,
  conversationId: string
) {
  const opened = await openWithCrossProviderFallback(data, decision);
  const stream = createPersistedSanitizedStream(opened.firstValue, opened.gen, {
    conversationId,
    provider: opened.provider,
    tier: decision.tier,
  });
  return new Response(stream, {
    status: 200,
    headers: {
      ...NO_STORE_HEADERS,
      "Content-Type": "text/plain; charset=utf-8",
      "X-Sabi-Source-Checked": "false",
      "X-Sabi-Provider": opened.provider,
      "X-Sabi-Route-Tier": decision.tier,
      "X-Sabi-Classifier": decision.classifier ?? "heuristic",
      "X-Sabi-Conversation-Id": conversationId,
    },
  });
}

export async function POST(request: Request) {
  if (!isSameOriginRequest(request)) return forbiddenOriginResponse();

  const userId = await getAuthenticatedUserId();
  if (!userId) return jsonError(dashboardContent.authRequiredError, 401);

  const limit = await checkRateLimit(
    `chat:user:${userId}`,
    CHAT_RATE_LIMIT,
    FIFTEEN_MIN_MS
  );
  if (!limit.ok) {
    return NextResponse.json(
      { error: dashboardContent.chatRateLimitError },
      { status: 429, headers: buildRateLimitHeaders(limit) }
    );
  }

  const data = await parseChatBody(request);
  if (!data) return jsonError(dashboardContent.invalidMessageError, 400);

  const decision = await resolveRoutedProviderAsync(data.messages, {
    gemini: Boolean(getGeminiConfig()),
    deepseek: Boolean(getDeepSeekConfig()),
  });
  if (!decision) return jsonError(dashboardContent.providerError, 503);

  const lastUserText = data.messages[data.messages.length - 1].text;
  const conversationId = await createOrAppendUserTurn({
    userId,
    conversationId: data.conversationId,
    userText: lastUserText,
  });
  if (!conversationId) return jsonError(dashboardContent.providerError, 404);

  try {
    return await buildAutoStreamResponse(data, decision, conversationId);
  } catch {
    return jsonError(dashboardContent.providerError, 503);
  }
}
