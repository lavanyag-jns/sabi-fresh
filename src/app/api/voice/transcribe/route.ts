// PRD F-02, F-11
import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { getSessionCookieName, getSessionUser } from "@/lib/auth";
import { getSubscriptionState } from "@/lib/payments/subscriptions";
import { buildRateLimitHeaders, checkRateLimit } from "@/lib/rate-limit";
import {
  forbiddenOriginResponse,
  isSameOriginRequest,
  NO_STORE_HEADERS,
} from "@/lib/request-security";
import {
  getDailyVoiceLimitForPlan,
  transcribeAudioWithGemini,
  validateVoiceRecording,
  VOICE_WINDOW_MS,
} from "@/lib/voice/transcribe";

async function getAuthenticatedUserId(): Promise<string | null> {
  const cookieStore = await cookies();
  const token = cookieStore.get(getSessionCookieName())?.value;
  const user = token ? await getSessionUser(token) : null;
  return user?.id ?? null;
}

function jsonResponse(body: Record<string, unknown>, status: number) {
  return NextResponse.json(body, { status, headers: NO_STORE_HEADERS });
}

async function parseVoiceForm(request: Request) {
  let form: FormData;
  try {
    form = await request.formData();
  } catch {
    return null;
  }
  const audio = form.get("audio");
  const durationSeconds = Number(form.get("durationSeconds"));
  if (!(audio instanceof File)) return null;
  const bytes = new Uint8Array(await audio.arrayBuffer());
  return { mimeType: audio.type, bytes, durationSeconds };
}

function transcribeErrorResponse(
  reason: "unconfigured" | "empty" | "provider_error"
) {
  if (reason === "empty") {
    return jsonResponse(
      { error: "Recording is empty. Please speak and try again." },
      400
    );
  }
  return jsonResponse(
    { error: "Could not transcribe right now. Please try again." },
    503
  );
}

async function enforceDailyVoiceQuota(userId: string) {
  const sub = await getSubscriptionState(userId);
  const dailyLimit = getDailyVoiceLimitForPlan(sub.planId);
  const limit = await checkRateLimit(
    `voice:daily:user:${userId}`,
    dailyLimit,
    VOICE_WINDOW_MS
  );
  if (!limit.ok) {
    return {
      ok: false as const,
      response: NextResponse.json(
        {
          error: "Daily voice limit reached. Try again in 24 hours.",
          quota: {
            planId: sub.planId,
            used: dailyLimit,
            limit: dailyLimit,
            remaining: 0,
          },
        },
        { status: 429, headers: buildRateLimitHeaders(limit) }
      ),
    };
  }
  return {
    ok: true as const,
    quota: {
      planId: sub.planId,
      used: dailyLimit - limit.remaining,
      limit: dailyLimit,
      remaining: limit.remaining,
    },
  };
}

export async function POST(request: Request) {
  if (!isSameOriginRequest(request)) return forbiddenOriginResponse();
  const userId = await getAuthenticatedUserId();
  if (!userId) return jsonResponse({ error: "Please log in first." }, 401);

  const parsed = await parseVoiceForm(request);
  if (!parsed) return transcribeErrorResponse("empty");

  const valid = validateVoiceRecording(parsed);
  if (!valid.ok) return jsonResponse({ error: valid.error }, 400);

  const quotaCheck = await enforceDailyVoiceQuota(userId);
  if (!quotaCheck.ok) return quotaCheck.response;

  const result = await transcribeAudioWithGemini(parsed.bytes, valid.mimeType);
  if (!result.ok) return transcribeErrorResponse(result.reason);
  return jsonResponse({ text: result.text, quota: quotaCheck.quota }, 200);
}
