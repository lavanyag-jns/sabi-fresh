// PRD F-13
export const ALLOWED_OCR_MIME_TYPES = [
  "image/png",
  "image/webp",
  "image/jpeg",
] as const;

export type AllowedOcrMimeType = (typeof ALLOWED_OCR_MIME_TYPES)[number];

export const MAX_OCR_BYTES = 2 * 1024 * 1024;
export const MAX_OCR_WIDTH = 2_000;
export const FREE_DAILY_OCR_LIMIT = 2;
export const PAID_DAILY_OCR_LIMIT = 30;
export const OCR_WINDOW_MS = 24 * 60 * 60 * 1000;

export function isAllowedOcrMimeType(
  mimeType: string
): mimeType is AllowedOcrMimeType {
  return (ALLOWED_OCR_MIME_TYPES as readonly string[]).includes(
    mimeType.toLowerCase()
  );
}

function matchesBytes(
  bytes: Uint8Array,
  offset: number,
  expected: readonly number[]
): boolean {
  return expected.every((val, idx) => bytes[offset + idx] === val);
}

export function detectImageMimeFromBytes(
  bytes: Uint8Array
): AllowedOcrMimeType | null {
  if (bytes.length < 12) return null;
  if (matchesBytes(bytes, 0, [0x89, 0x50, 0x4e, 0x47])) return "image/png";
  if (matchesBytes(bytes, 0, [0xff, 0xd8, 0xff])) return "image/jpeg";
  const isWebp =
    matchesBytes(bytes, 0, [0x52, 0x49, 0x46, 0x46]) &&
    matchesBytes(bytes, 8, [0x57, 0x45, 0x42, 0x50]);
  return isWebp ? "image/webp" : null;
}

export function getDailyOcrLimitForPlan(planId: string): number {
  return planId === "weekly" || planId === "monthly"
    ? PAID_DAILY_OCR_LIMIT
    : FREE_DAILY_OCR_LIMIT;
}

function hasValidDimensions(width: number, height: number): boolean {
  return (
    Number.isInteger(width) &&
    Number.isInteger(height) &&
    width > 0 &&
    height > 0 &&
    width <= MAX_OCR_WIDTH
  );
}

export function validateOcrMetadata(params: {
  mimeType: string;
  sizeBytes: number;
  width: number;
  height: number;
  bytes: Uint8Array;
}): { ok: true; mimeType: AllowedOcrMimeType } | { ok: false; error: string } {
  const normalized = params.mimeType.toLowerCase();
  if (!isAllowedOcrMimeType(normalized)) {
    return { ok: false, error: "Only PNG, WEBP, and JPG images are allowed." };
  }
  if (params.sizeBytes <= 0 || params.sizeBytes > MAX_OCR_BYTES) {
    return {
      ok: false,
      error: "Image must be 2 MB or smaller after shrinking.",
    };
  }
  if (!hasValidDimensions(params.width, params.height)) {
    return {
      ok: false,
      error: "Image width must be 2000px or smaller after shrinking.",
    };
  }
  const detected = detectImageMimeFromBytes(params.bytes);
  if (!detected || detected !== normalized) {
    return {
      ok: false,
      error: "File content does not match an allowed image.",
    };
  }
  return { ok: true, mimeType: detected };
}
