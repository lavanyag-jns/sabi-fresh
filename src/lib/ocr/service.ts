// PRD F-13
import { createGeminiClient, getGeminiConfig } from "@/lib/ai/gemini";
import { getDb } from "@/lib/db";
import { logInfo } from "@/lib/logger";
import { getSubscriptionState } from "@/lib/payments/subscriptions";
import {
  getDailyOcrLimitForPlan,
  OCR_WINDOW_MS,
  type AllowedOcrMimeType,
} from "./validation";

export interface OcrQuotaStatus {
  planId: string;
  used: number;
  limit: number;
  remaining: number;
}

export interface UploadedImageSummary {
  id: string;
  fileName: string;
  mimeType: string;
  sizeBytes: number;
  width: number;
  height: number;
  extractedText: string | null;
  status: string;
  createdAt: string;
}

const OCR_SYSTEM_PROMPT = [
  "You are an accurate OCR engine for Nigerian university lecture notes.",
  "Transcribe all readable text, headings, equations, and bullet points faithfully.",
  "Do not invent missing text. If no readable text exists, reply with: NO_READABLE_TEXT.",
].join(" ");

export async function getUserOcrQuota(
  userId: string,
  now = new Date()
): Promise<OcrQuotaStatus> {
  const sub = await getSubscriptionState(userId, now);
  const limit = getDailyOcrLimitForPlan(sub.planId);
  const since = new Date(now.getTime() - OCR_WINDOW_MS);
  const used = await getDb().uploadedImage.count({
    where: { userId, createdAt: { gte: since } },
  });
  return {
    planId: sub.planId,
    used,
    limit,
    remaining: Math.max(0, limit - used),
  };
}

export async function extractTextFromImage(
  bytes: Uint8Array,
  mimeType: AllowedOcrMimeType
): Promise<string | null> {
  const cfg = getGeminiConfig();
  if (!cfg) return null;
  const client = createGeminiClient();
  const base64 = Buffer.from(bytes).toString("base64");
  const response = await client.models.generateContent({
    model: cfg.model,
    contents: [
      {
        role: "user",
        parts: [
          { inlineData: { mimeType, data: base64 } },
          { text: "Extract all readable text from these lecture notes." },
        ],
      },
    ],
    config: { systemInstruction: OCR_SYSTEM_PROMPT, maxOutputTokens: 2048 },
  });
  const text = response.text?.trim() ?? "";
  if (!text || text === "NO_READABLE_TEXT") return null;
  return text;
}

const IMAGE_SUMMARY_SELECT = {
  id: true,
  fileName: true,
  mimeType: true,
  sizeBytes: true,
  width: true,
  height: true,
  extractedText: true,
  status: true,
  createdAt: true,
} as const;

async function runOcrExtraction(
  bytes: Uint8Array,
  mimeType: AllowedOcrMimeType
): Promise<{ extractedText: string | null; status: "completed" | "failed" }> {
  try {
    const text = await extractTextFromImage(bytes, mimeType);
    return text
      ? { extractedText: text, status: "completed" }
      : { extractedText: null, status: "failed" };
  } catch {
    return { extractedText: null, status: "failed" };
  }
}

interface SaveOcrParams {
  userId: string;
  fileName: string;
  mimeType: AllowedOcrMimeType;
  sizeBytes: number;
  width: number;
  height: number;
  bytes: Uint8Array;
  now?: Date;
}

async function persistOcrImageRow(
  params: SaveOcrParams,
  extractedText: string | null,
  status: string,
  now: Date
): Promise<UploadedImageSummary> {
  const saved = await getDb().uploadedImage.create({
    data: {
      userId: params.userId,
      fileName: params.fileName.slice(0, 120),
      mimeType: params.mimeType,
      sizeBytes: params.sizeBytes,
      width: params.width,
      height: params.height,
      imageData: Buffer.from(params.bytes),
      extractedText,
      status,
      createdAt: now,
    },
    select: IMAGE_SUMMARY_SELECT,
  });
  logInfo("ocr.image.processed", {
    mimeType: saved.mimeType,
    sizeBytes: saved.sizeBytes,
    width: saved.width,
    status: saved.status,
  });
  return { ...saved, createdAt: saved.createdAt.toISOString() };
}

export async function saveAndProcessOcrImage(
  params: SaveOcrParams
): Promise<
  | { ok: true; image: UploadedImageSummary; quota: OcrQuotaStatus }
  | { ok: false; reason: "quota_exceeded"; quota: OcrQuotaStatus }
> {
  const now = params.now ?? new Date();
  const quota = await getUserOcrQuota(params.userId, now);
  if (quota.remaining <= 0) {
    return { ok: false, reason: "quota_exceeded", quota };
  }
  const { extractedText, status } = await runOcrExtraction(
    params.bytes,
    params.mimeType
  );
  const image = await persistOcrImageRow(params, extractedText, status, now);
  return {
    ok: true,
    image,
    quota: {
      ...quota,
      used: quota.used + 1,
      remaining: Math.max(0, quota.remaining - 1),
    },
  };
}

export async function listUserUploadedImages(
  userId: string
): Promise<UploadedImageSummary[]> {
  const rows = await getDb().uploadedImage.findMany({
    where: { userId },
    orderBy: { createdAt: "desc" },
    take: 20,
    select: {
      id: true,
      fileName: true,
      mimeType: true,
      sizeBytes: true,
      width: true,
      height: true,
      extractedText: true,
      status: true,
      createdAt: true,
    },
  });
  return rows.map((r) => ({ ...r, createdAt: r.createdAt.toISOString() }));
}
