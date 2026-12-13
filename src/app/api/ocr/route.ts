// PRD F-13
import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { z } from "zod";
import { getSessionCookieName, getSessionUser } from "@/lib/auth";
import {
  getUserOcrQuota,
  listUserUploadedImages,
  saveAndProcessOcrImage,
} from "@/lib/ocr/service";
import { MAX_OCR_WIDTH, validateOcrMetadata } from "@/lib/ocr/validation";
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

const OCR_READ_LIMIT = 60;

const ocrDimensionsSchema = z.object({
  width: z.coerce.number().int().min(1).max(MAX_OCR_WIDTH),
  height: z.coerce.number().int().min(1).max(20_000),
});

async function getAuthenticatedUserId(): Promise<string | null> {
  const cookieStore = await cookies();
  const token = cookieStore.get(getSessionCookieName())?.value;
  const user = token ? await getSessionUser(token) : null;
  return user?.id ?? null;
}

function jsonResponse(body: Record<string, unknown>, status: number) {
  return NextResponse.json(body, { status, headers: NO_STORE_HEADERS });
}

async function parseOcrFormData(request: Request) {
  let form: FormData;
  try {
    form = await request.formData();
  } catch {
    return null;
  }
  const file = form.get("file");
  const dims = ocrDimensionsSchema.safeParse({
    width: form.get("width"),
    height: form.get("height"),
  });
  if (!(file instanceof File) || !dims.success) return null;
  const bytes = new Uint8Array(await file.arrayBuffer());
  return {
    fileName: file.name || "lecture-note",
    mimeType: file.type,
    sizeBytes: bytes.byteLength,
    width: dims.data.width,
    height: dims.data.height,
    bytes,
  };
}

export async function GET() {
  const userId = await getAuthenticatedUserId();
  if (!userId) return jsonResponse({ error: "Authentication required." }, 401);

  const limit = await checkRateLimit(
    `ocr:read:${userId}`,
    OCR_READ_LIMIT,
    FIFTEEN_MIN_MS
  );
  if (!limit.ok) {
    return NextResponse.json(
      { error: "Too many requests. Please wait a minute." },
      { status: 429, headers: buildRateLimitHeaders(limit) }
    );
  }

  const [quota, images] = await Promise.all([
    getUserOcrQuota(userId),
    listUserUploadedImages(userId),
  ]);
  return jsonResponse({ quota, images }, 200);
}

export async function POST(request: Request) {
  if (!isSameOriginRequest(request)) return forbiddenOriginResponse();

  const userId = await getAuthenticatedUserId();
  if (!userId) return jsonResponse({ error: "Authentication required." }, 401);

  const upload = await parseOcrFormData(request);
  if (!upload) {
    return jsonResponse({ error: "Upload a valid lecture note image." }, 400);
  }

  const valid = validateOcrMetadata(upload);
  if (!valid.ok) return jsonResponse({ error: valid.error }, 400);

  const result = await saveAndProcessOcrImage({
    userId,
    fileName: upload.fileName,
    mimeType: valid.mimeType,
    sizeBytes: upload.sizeBytes,
    width: upload.width,
    height: upload.height,
    bytes: upload.bytes,
  });
  if (!result.ok) {
    return jsonResponse(
      {
        error: "Daily image upload limit reached. Try again in 24 hours.",
        quota: result.quota,
      },
      429
    );
  }

  return jsonResponse({ image: result.image, quota: result.quota }, 201);
}
