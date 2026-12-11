// PRD F-02, F-08, R18
import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { dashboardContent } from "@/content/dashboard";
import { getDeepSeekConfig, streamDeepSeekReply } from "@/lib/ai/deepseek";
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

async function buildDeepSeekStreamResponse(
  data: ChatRequestBody,
  conversationId: string
) {
  const gen = streamDeepSeekReply({
    systemInstruction: buildChatSystemPrompt(),
    messages: data.messages,
  });
  const first = await gen.next();
  if (first.done) return jsonError(dashboardContent.providerError, 503);

  const stream = createPersistedSanitizedStream(first.value, gen, {
    conversationId,
    provider: "deepseek",
  });
  return new Response(stream, {
    status: 200,
    headers: {
      ...NO_STORE_HEADERS,
      "Content-Type": "text/plain; charset=utf-8",
      "X-Sabi-Source-Checked": "false",
      "X-Sabi-Provider": "deepseek",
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
  if (!getDeepSeekConfig())
    return jsonError(dashboardContent.providerError, 503);

  const lastUserText = data.messages[data.messages.length - 1].text;
  const conversationId = await createOrAppendUserTurn({
    userId,
    conversationId: data.conversationId,
    userText: lastUserText,
  });
  if (!conversationId) return jsonError(dashboardContent.providerError, 404);

  try {
    return await buildDeepSeekStreamResponse(data, conversationId);
  } catch {
    return jsonError(dashboardContent.providerError, 503);
  }
}
