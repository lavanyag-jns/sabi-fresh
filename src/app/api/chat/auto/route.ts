// PRD F-02, R18
import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { dashboardContent } from "@/content/dashboard";
import { getDeepSeekConfig, streamDeepSeekReply } from "@/lib/ai/deepseek";
import { sanitizeChatText } from "@/lib/ai/format";
import { getGeminiConfig, streamChatReply } from "@/lib/ai/gemini";
import {
  resolveRoutedProviderAsync,
  type RouteDecision,
} from "@/lib/ai/router";
import { getSessionCookieName, getSessionUser } from "@/lib/auth";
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

function createSanitizedStream(
  firstValue: string,
  gen: AsyncGenerator<string>
): ReadableStream<Uint8Array> {
  const encoder = new TextEncoder();
  return new ReadableStream<Uint8Array>({
    async start(controller) {
      let buffer = firstValue;
      const flushLines = () => {
        const idx = buffer.lastIndexOf("\n");
        if (idx === -1) return;
        const ready = buffer.slice(0, idx + 1);
        buffer = buffer.slice(idx + 1);
        controller.enqueue(encoder.encode(sanitizeChatText(ready)));
      };
      try {
        flushLines();
        for await (const chunk of gen) {
          buffer += chunk;
          flushLines();
        }
        if (buffer) {
          controller.enqueue(encoder.encode(sanitizeChatText(buffer)));
        }
        controller.close();
      } catch {
        controller.close();
      }
    },
  });
}

async function buildAutoStreamResponse(
  data: ChatRequestBody,
  decision: RouteDecision
) {
  const req = {
    systemInstruction: buildChatSystemPrompt(),
    messages: data.messages,
  };
  const gen =
    decision.provider === "deepseek"
      ? streamDeepSeekReply(req)
      : streamChatReply(req);
  const first = await gen.next();
  if (first.done) return jsonError(dashboardContent.providerError, 503);

  return new Response(createSanitizedStream(first.value, gen), {
    status: 200,
    headers: {
      ...NO_STORE_HEADERS,
      "Content-Type": "text/plain; charset=utf-8",
      "X-Sabi-Source-Checked": "false",
      "X-Sabi-Provider": decision.provider,
      "X-Sabi-Route-Tier": decision.tier,
      "X-Sabi-Classifier": decision.classifier ?? "heuristic",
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

  try {
    return await buildAutoStreamResponse(data, decision);
  } catch {
    return jsonError(dashboardContent.providerError, 503);
  }
}
