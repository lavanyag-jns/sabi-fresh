import { beforeEach, describe, expect, it, vi } from "vitest";

const {
  cookiesGetMock,
  getSessionUserMock,
  getSubscriptionStateMock,
  checkRateLimitMock,
  getGeminiConfigMock,
  generateContentMock,
} = vi.hoisted(() => ({
  cookiesGetMock: vi.fn(),
  getSessionUserMock: vi.fn(),
  getSubscriptionStateMock: vi.fn(),
  checkRateLimitMock: vi.fn(),
  getGeminiConfigMock: vi.fn(),
  generateContentMock: vi.fn(),
}));

vi.mock("next/headers", () => ({
  cookies: vi.fn(async () => ({ get: cookiesGetMock })),
}));
vi.mock("@/lib/auth", () => ({
  getSessionCookieName: () => "sabi_session",
  getSessionUser: getSessionUserMock,
}));
vi.mock("@/lib/payments/subscriptions", () => ({
  getSubscriptionState: getSubscriptionStateMock,
}));
vi.mock("@/lib/rate-limit", () => ({
  checkRateLimit: checkRateLimitMock,
  buildRateLimitHeaders: () => ({
    "Retry-After": "86400",
    "Cache-Control": "no-store",
  }),
}));
vi.mock("@/lib/ai/gemini", () => ({
  getGeminiConfig: getGeminiConfigMock,
  createGeminiClient: () => ({
    models: { generateContent: generateContentMock },
  }),
}));

import { POST as transcribePost } from "@/app/api/voice/transcribe/route";
import {
  FREE_DAILY_VOICE_LIMIT,
  getDailyVoiceLimitForPlan,
  MAX_VOICE_BYTES,
  MAX_VOICE_SECONDS,
  PAID_DAILY_VOICE_LIMIT,
  validateVoiceRecording,
  VOICE_WINDOW_MS,
} from "@/lib/voice/transcribe";

function makeVoiceReq(
  bytes: Uint8Array,
  durationSeconds: number,
  mime = "audio/webm",
  origin = "https://sabi.app"
) {
  const form = new FormData();
  const copy = new Uint8Array(bytes.byteLength);
  copy.set(bytes);
  form.append("audio", new File([copy], "voice.webm", { type: mime }));
  form.append("durationSeconds", String(durationSeconds));
  return new Request("https://sabi.app/api/voice/transcribe", {
    method: "POST",
    headers: { host: "sabi.app", origin },
    body: form,
  });
}

describe("F-02 Server-side voice transcription (POST /api/voice/transcribe)", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    cookiesGetMock.mockReturnValue({ value: "valid-token" });
    getSessionUserMock.mockResolvedValue({
      id: "user-1",
      contact: "student@uni.ng",
      contactType: "email",
    });
    getSubscriptionStateMock.mockResolvedValue({
      planId: "free",
      currentPeriodStart: new Date(),
      currentPeriodEnd: null,
      cancelAtPeriodEnd: false,
      scheduledPlanId: null,
      creditBalanceSubunits: 0,
    });
    checkRateLimitMock.mockResolvedValue({
      ok: true,
      limit: FREE_DAILY_VOICE_LIMIT,
      remaining: 1,
      retryAfterSeconds: 0,
      resetEpochSeconds: 9999999999,
    });
    getGeminiConfigMock.mockReturnValue({
      apiKey: "gem-test",
      model: "gemini-3.5-flash-lite",
    });
  });

  it("rejects empty recordings, >60s clips, oversized files, and unsupported MIME types", () => {
    const validBytes = new Uint8Array(256).fill(1);
    expect(
      validateVoiceRecording({
        mimeType: "audio/webm;codecs=opus",
        bytes: validBytes,
        durationSeconds: 15,
      })
    ).toEqual({ ok: true, mimeType: "audio/webm" });

    expect(
      validateVoiceRecording({
        mimeType: "audio/webm",
        bytes: new Uint8Array(0),
        durationSeconds: 3,
      }).ok
    ).toBe(false);

    expect(
      validateVoiceRecording({
        mimeType: "audio/webm",
        bytes: validBytes,
        durationSeconds: MAX_VOICE_SECONDS + 1,
      }).ok
    ).toBe(false);

    expect(
      validateVoiceRecording({
        mimeType: "audio/webm",
        bytes: new Uint8Array(MAX_VOICE_BYTES + 1),
        durationSeconds: 30,
      }).ok
    ).toBe(false);

    expect(
      validateVoiceRecording({
        mimeType: "text/plain",
        bytes: validBytes,
        durationSeconds: 5,
      }).ok
    ).toBe(false);
  });

  it("enforces CSRF/auth, sends base64 audio to Gemini server-side, and rejects silent clips", async () => {
    const validBytes = new Uint8Array(256).fill(7);

    const csrfRes = await transcribePost(
      makeVoiceReq(validBytes, 5, "audio/webm", "https://evil.example")
    );
    expect(csrfRes.status).toBe(403);

    cookiesGetMock.mockReturnValueOnce(undefined);
    const unauthRes = await transcribePost(makeVoiceReq(validBytes, 5));
    expect(unauthRes.status).toBe(401);

    const emptyRes = await transcribePost(makeVoiceReq(new Uint8Array(0), 1));
    expect(emptyRes.status).toBe(400);

    generateContentMock.mockResolvedValueOnce({ text: "EMPTY_AUDIO" });
    const silentRes = await transcribePost(makeVoiceReq(validBytes, 4));
    expect(silentRes.status).toBe(400);

    generateContentMock.mockResolvedValueOnce({
      text: "Explain osmosis for a 100 level biology student.",
    });
    const okRes = await transcribePost(makeVoiceReq(validBytes, 8));
    expect(okRes.status).toBe(200);
    expect(await okRes.json()).toEqual({
      text: "Explain osmosis for a 100 level biology student.",
      quota: { planId: "free", used: 1, limit: 2, remaining: 1 },
    });
    expect(checkRateLimitMock).toHaveBeenCalledWith(
      "voice:daily:user:user-1",
      FREE_DAILY_VOICE_LIMIT,
      VOICE_WINDOW_MS
    );

    // Free user hits 2/day limit -> 429
    checkRateLimitMock.mockResolvedValueOnce({
      ok: false,
      limit: FREE_DAILY_VOICE_LIMIT,
      remaining: 0,
      retryAfterSeconds: 86400,
      resetEpochSeconds: 9999999999,
    });
    const limitedRes = await transcribePost(makeVoiceReq(validBytes, 5));
    expect(limitedRes.status).toBe(429);

    // Paid user gets 30/day limit
    expect(getDailyVoiceLimitForPlan("free")).toBe(2);
    expect(getDailyVoiceLimitForPlan("weekly")).toBe(30);
    expect(getDailyVoiceLimitForPlan("monthly")).toBe(30);
    getSubscriptionStateMock.mockResolvedValueOnce({
      planId: "monthly",
      currentPeriodStart: new Date(),
      currentPeriodEnd: new Date(Date.now() + 86_400_000),
      cancelAtPeriodEnd: false,
      scheduledPlanId: null,
      creditBalanceSubunits: 0,
    });
    checkRateLimitMock.mockResolvedValueOnce({
      ok: true,
      limit: PAID_DAILY_VOICE_LIMIT,
      remaining: 29,
      retryAfterSeconds: 0,
      resetEpochSeconds: 9999999999,
    });
    generateContentMock.mockResolvedValueOnce({ text: "Paid user question." });
    const paidRes = await transcribePost(makeVoiceReq(validBytes, 6));
    expect(paidRes.status).toBe(200);
    expect(checkRateLimitMock).toHaveBeenLastCalledWith(
      "voice:daily:user:user-1",
      PAID_DAILY_VOICE_LIMIT,
      VOICE_WINDOW_MS
    );
    expect(await paidRes.json()).toEqual({
      text: "Paid user question.",
      quota: { planId: "monthly", used: 1, limit: 30, remaining: 29 },
    });
    expect(generateContentMock).toHaveBeenCalledWith(
      expect.objectContaining({
        contents: [
          expect.objectContaining({
            parts: expect.arrayContaining([
              expect.objectContaining({
                inlineData: {
                  mimeType: "audio/webm",
                  data: Buffer.from(validBytes).toString("base64"),
                },
              }),
            ]),
          }),
        ],
      })
    );
  });
});
