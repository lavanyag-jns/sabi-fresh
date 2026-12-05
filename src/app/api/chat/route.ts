// PRD F-02, R18
import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { dashboardContent } from "@/content/dashboard";
import { composeChatAnswer } from "@/lib/ai/composing";
import { getSessionCookieName, getSessionUser } from "@/lib/auth";
import { chatRequestSchema } from "@/lib/chat-schemas";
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

  const result = await composeChatAnswer(data.messages);
  if (!result.ok) return jsonError(dashboardContent.providerError, 503);

  return NextResponse.json(
    {
      reply: result.text,
      model: result.model,
      sourceChecked: result.sourceChecked,
    },
    { headers: NO_STORE_HEADERS }
  );
}
