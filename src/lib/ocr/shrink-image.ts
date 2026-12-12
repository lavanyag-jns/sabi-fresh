// PRD F-13
import {
  isAllowedOcrMimeType,
  MAX_OCR_BYTES,
  MAX_OCR_WIDTH,
  type AllowedOcrMimeType,
} from "./validation";

export type ShrinkImageResult =
  | {
      ok: true;
      file: File;
      mimeType: AllowedOcrMimeType;
      width: number;
      height: number;
      sizeBytes: number;
    }
  | { ok: false; error: string };

const QUALITY_STEPS = [0.88, 0.76, 0.64, 0.52];

function loadImageElement(file: File): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      URL.revokeObjectURL(url);
      resolve(img);
    };
    img.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error("image_decode_failed"));
    };
    img.src = url;
  });
}

function canvasToBlob(
  canvas: HTMLCanvasElement,
  mimeType: AllowedOcrMimeType,
  quality?: number
): Promise<Blob | null> {
  return new Promise((resolve) => {
    canvas.toBlob((blob) => resolve(blob), mimeType, quality);
  });
}

function renderScaledCanvas(
  img: HTMLImageElement,
  width: number,
  height: number
): HTMLCanvasElement {
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("canvas_context_unavailable");
  ctx.drawImage(img, 0, 0, width, height);
  return canvas;
}

async function compressCanvas(
  canvas: HTMLCanvasElement,
  mimeType: AllowedOcrMimeType
): Promise<Blob | null> {
  if (mimeType === "image/png") {
    return canvasToBlob(canvas, mimeType);
  }
  let latest: Blob | null = null;
  for (const quality of QUALITY_STEPS) {
    latest = await canvasToBlob(canvas, mimeType, quality);
    if (latest && latest.size <= MAX_OCR_BYTES) return latest;
  }
  return latest;
}

export async function shrinkImageInBrowser(
  file: File
): Promise<ShrinkImageResult> {
  const mimeType = file.type.toLowerCase();
  if (!isAllowedOcrMimeType(mimeType)) {
    return { ok: false, error: "Choose a PNG, WEBP, or JPG image." };
  }

  let img: HTMLImageElement;
  try {
    img = await loadImageElement(file);
  } catch {
    return { ok: false, error: "Could not read that image file." };
  }

  const scale =
    img.naturalWidth > MAX_OCR_WIDTH ? MAX_OCR_WIDTH / img.naturalWidth : 1;
  const width = Math.max(1, Math.round(img.naturalWidth * scale));
  const height = Math.max(1, Math.round(img.naturalHeight * scale));

  const canvas = renderScaledCanvas(img, width, height);
  const blob = await compressCanvas(canvas, mimeType);
  if (!blob) {
    return { ok: false, error: "Could not shrink that image." };
  }
  if (blob.size > MAX_OCR_BYTES) {
    return {
      ok: false,
      error: "Image is still over 2 MB after shrinking. Try a smaller photo.",
    };
  }

  const shrunk = new File([blob], file.name, { type: mimeType });
  return {
    ok: true,
    file: shrunk,
    mimeType,
    width,
    height,
    sizeBytes: shrunk.size,
  };
}
