import { dashboardContent } from "@/content/dashboard";
import { shrinkImageInBrowser } from "@/lib/ocr/shrink-image";

export interface QuotaInfo {
  used: number;
  limit: number;
  remaining: number;
}

export interface QueuedImage {
  id: string;
  file: File;
  fileName: string;
  sizeKb: number;
  width: number;
  height: number;
  previewUrl: string;
}

export interface OcrResultState {
  count: number;
  extractedText: string;
}

async function uploadShrunkImage(
  item: QueuedImage
): Promise<
  | { ok: true; text: string | null; quota?: QuotaInfo }
  | { ok: false; error: string; quota?: QuotaInfo }
> {
  const form = new FormData();
  form.append("file", item.file);
  form.append("width", String(item.width));
  form.append("height", String(item.height));
  try {
    const res = await fetch("/api/ocr", { method: "POST", body: form });
    const data = (await res.json().catch(() => ({}))) as {
      error?: string;
      quota?: QuotaInfo;
      image?: { extractedText: string | null };
    };
    if (!res.ok) {
      return {
        ok: false,
        error: data.error ?? dashboardContent.ocrUploadError,
        quota: data.quota,
      };
    }
    return {
      ok: true,
      text: data.image?.extractedText ?? null,
      quota: data.quota,
    };
  } catch {
    return { ok: false, error: dashboardContent.ocrUploadError };
  }
}

export async function shrinkFilesToQueue(files: File[]): Promise<{
  added: QueuedImage[];
  firstError: string;
}> {
  const added: QueuedImage[] = [];
  let firstError = "";
  for (let i = 0; i < files.length; i += 1) {
    const shrunk = await shrinkImageInBrowser(files[i]);
    if (!shrunk.ok) {
      if (!firstError) firstError = shrunk.error;
      continue;
    }
    added.push({
      id: `img-${Date.now()}-${i}-${Math.random().toString(36).slice(2, 6)}`,
      file: shrunk.file,
      fileName: shrunk.file.name,
      sizeKb: Math.max(1, Math.round(shrunk.sizeBytes / 1024)),
      width: shrunk.width,
      height: shrunk.height,
      previewUrl: URL.createObjectURL(shrunk.file),
    });
  }
  return { added, firstError };
}

export async function uploadQueuedBatch(items: QueuedImage[]) {
  const texts: string[] = [];
  const remaining: QueuedImage[] = [];
  let quota: QuotaInfo | undefined;
  let error = "";

  for (let i = 0; i < items.length; i += 1) {
    const res = await uploadShrunkImage(items[i]);
    if (res.quota) quota = res.quota;
    if (!res.ok) {
      error = res.error;
      remaining.push(...items.slice(i));
      break;
    }
    URL.revokeObjectURL(items[i].previewUrl);
    if (res.text) texts.push(`${items[i].fileName}:\n${res.text}`);
  }
  return { texts, remaining, quota, error };
}
