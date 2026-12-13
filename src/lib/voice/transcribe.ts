// PRD F-02
import { createGeminiClient, getGeminiConfig } from "@/lib/ai/gemini";

export const MAX_VOICE_SECONDS = 60;
export const MAX_VOICE_BYTES = Math.round(1.5 * 1024 * 1024);
export const MIN_VOICE_BYTES = 100;
export const FREE_DAILY_VOICE_LIMIT = 2;
export const PAID_DAILY_VOICE_LIMIT = 30;
export const VOICE_WINDOW_MS = 24 * 60 * 60 * 1000;

export function getDailyVoiceLimitForPlan(planId: string): number {
  return planId === "weekly" || planId === "monthly"
    ? PAID_DAILY_VOICE_LIMIT
    : FREE_DAILY_VOICE_LIMIT;
}

export const ALLOWED_AUDIO_MIME_TYPES = [
  "audio/webm",
  "audio/ogg",
  "audio/mp4",
  "audio/mpeg",
  "audio/wav",
] as const;

export type AllowedAudioMimeType = (typeof ALLOWED_AUDIO_MIME_TYPES)[number];

const TRANSCRIBE_SYSTEM_PROMPT = [
  "You are a speech-to-text transcriber for Nigerian university students.",
  "Transcribe the spoken question accurately in clean standard English.",
  "Return ONLY the transcribed text with no preamble, quotes, or timestamps.",
  "If the audio is silent, blank, or has no clear speech, reply with: EMPTY_AUDIO",
].join(" ");

export function normalizeAudioMime(
  rawMime: string
): AllowedAudioMimeType | null {
  const base = rawMime.split(";")[0]?.trim().toLowerCase() ?? "";
  if (base === "audio/x-m4a") return "audio/mp4";
  return (ALLOWED_AUDIO_MIME_TYPES as readonly string[]).includes(base)
    ? (base as AllowedAudioMimeType)
    : null;
}

export function validateVoiceRecording(params: {
  mimeType: string;
  bytes: Uint8Array;
  durationSeconds: number;
}):
  { ok: true; mimeType: AllowedAudioMimeType } | { ok: false; error: string } {
  if (params.bytes.byteLength < MIN_VOICE_BYTES) {
    return {
      ok: false,
      error: "Recording is empty. Please speak and try again.",
    };
  }
  if (params.bytes.byteLength > MAX_VOICE_BYTES) {
    return {
      ok: false,
      error: "Recording is too large. Keep it under 60 seconds.",
    };
  }
  if (
    !Number.isFinite(params.durationSeconds) ||
    params.durationSeconds <= 0 ||
    params.durationSeconds > MAX_VOICE_SECONDS
  ) {
    return {
      ok: false,
      error: "Recording must be between 1 and 60 seconds.",
    };
  }
  const mimeType = normalizeAudioMime(params.mimeType);
  if (!mimeType) {
    return { ok: false, error: "Unsupported audio format." };
  }
  return { ok: true, mimeType };
}

export async function transcribeAudioWithGemini(
  bytes: Uint8Array,
  mimeType: AllowedAudioMimeType
): Promise<
  | { ok: true; text: string }
  | { ok: false; reason: "unconfigured" | "empty" | "provider_error" }
> {
  const cfg = getGeminiConfig();
  if (!cfg) return { ok: false, reason: "unconfigured" };

  try {
    const client = createGeminiClient();
    const base64Audio = Buffer.from(bytes).toString("base64");
    const response = await client.models.generateContent({
      model: cfg.model,
      contents: [
        {
          role: "user",
          parts: [
            { inlineData: { mimeType, data: base64Audio } },
            { text: "Transcribe this voice prompt into plain text." },
          ],
        },
      ],
      config: {
        systemInstruction: TRANSCRIBE_SYSTEM_PROMPT,
        maxOutputTokens: 512,
        temperature: 0,
      },
    });
    const text = response.text?.trim() ?? "";
    if (!text || text === "EMPTY_AUDIO") {
      return { ok: false, reason: "empty" };
    }
    return { ok: true, text };
  } catch {
    return { ok: false, reason: "provider_error" };
  }
}
