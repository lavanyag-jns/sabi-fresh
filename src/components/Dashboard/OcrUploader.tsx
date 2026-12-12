"use client";

import { useEffect, useRef, useState, type ChangeEvent } from "react";
import { dashboardContent } from "@/content/dashboard";
import { shrinkImageInBrowser } from "@/lib/ocr/shrink-image";
import styles from "./DashboardShell.module.css";

interface QuotaInfo {
  used: number;
  limit: number;
  remaining: number;
}

interface OcrResultState {
  fileName: string;
  sizeKb: number;
  width: number;
  extractedText: string;
}

async function uploadShrunkImage(
  file: File,
  width: number,
  height: number
): Promise<
  | { ok: true; text: string | null; quota?: QuotaInfo }
  | { ok: false; error: string; quota?: QuotaInfo }
> {
  const form = new FormData();
  form.append("file", file);
  form.append("width", String(width));
  form.append("height", String(height));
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

async function shrinkAndUploadFile(
  file: File
): Promise<
  | { ok: true; result: OcrResultState; quota?: QuotaInfo }
  | { ok: false; error: string; quota?: QuotaInfo }
> {
  const shrunk = await shrinkImageInBrowser(file);
  if (!shrunk.ok) return { ok: false, error: shrunk.error };

  const uploaded = await uploadShrunkImage(
    shrunk.file,
    shrunk.width,
    shrunk.height
  );
  if (!uploaded.ok) {
    return { ok: false, error: uploaded.error, quota: uploaded.quota };
  }
  if (!uploaded.text) {
    return {
      ok: false,
      error: dashboardContent.ocrNoTextError,
      quota: uploaded.quota,
    };
  }
  return {
    ok: true,
    quota: uploaded.quota,
    result: {
      fileName: shrunk.file.name,
      sizeKb: Math.max(1, Math.round(shrunk.sizeBytes / 1024)),
      width: shrunk.width,
      extractedText: uploaded.text,
    },
  };
}

function useOcrUploader() {
  const [quota, setQuota] = useState<QuotaInfo | null>(null);
  const [statusText, setStatusText] = useState("");
  const [error, setError] = useState("");
  const [result, setResult] = useState<OcrResultState | null>(null);

  useEffect(() => {
    let active = true;
    void fetch("/api/ocr")
      .then((r) => (r.ok ? r.json() : null))
      .then((d: { quota?: QuotaInfo } | null) => {
        if (active && d?.quota) setQuota(d.quota);
      })
      .catch(() => undefined);
    return () => {
      active = false;
    };
  }, []);

  const handleFile = async (file: File) => {
    setError("");
    setResult(null);
    setStatusText(dashboardContent.ocrReading);
    const out = await shrinkAndUploadFile(file);
    setStatusText("");
    if (out.quota) setQuota(out.quota);
    if (!out.ok) setError(out.error);
    else setResult(out.result);
  };

  return { quota, statusText, error, result, setResult, handleFile };
}

function OcrResultCard({
  result,
  onAskSabi,
  onClear,
}: {
  result: OcrResultState;
  onAskSabi: (prompt: string) => void;
  onClear: () => void;
}) {
  return (
    <div className={styles.ocrResult}>
      <p className={styles.badge}>
        {`${dashboardContent.ocrResultHeading} (${result.sizeKb} KB, ${result.width}px)`}
      </p>
      <p className={styles.messageText}>{result.extractedText}</p>
      <div className={styles.ocrBar}>
        <button
          type="button"
          className={styles.metaAction}
          onClick={() => {
            onAskSabi(
              `${dashboardContent.ocrAskPromptPrefix}${result.extractedText}`
            );
            onClear();
          }}
        >
          {dashboardContent.ocrAskSabiBtn}
        </button>
        <button type="button" className={styles.metaAction} onClick={onClear}>
          {dashboardContent.ocrClearBtn}
        </button>
      </div>
    </div>
  );
}

interface OcrPickerProps {
  disabled: boolean;
  statusText: string;
  quota: QuotaInfo | null;
  onPickFile: (file: File) => void;
}

function OcrPickerBar(p: OcrPickerProps) {
  const inputRef = useRef<HTMLInputElement | null>(null);
  const onChange = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (file) p.onPickFile(file);
  };
  const busy = p.disabled || Boolean(p.statusText);
  const quotaLabel = p.quota
    ? `${p.quota.remaining}/${p.quota.limit} ${dashboardContent.ocrQuotaSuffix}`
    : null;
  return (
    <div className={styles.ocrBar}>
      <input
        ref={inputRef}
        id="ocr-file-input"
        type="file"
        accept="image/png,image/webp,image/jpeg"
        className={styles.srOnly}
        aria-label={dashboardContent.ocrInputLabel}
        onChange={onChange}
        disabled={busy}
      />
      <button
        type="button"
        className={styles.metaAction}
        disabled={busy}
        onClick={() => inputRef.current?.click()}
      >
        {p.statusText || dashboardContent.ocrUploadBtn}
      </button>
      {quotaLabel ? (
        <span className={styles.ocrQuota}>{quotaLabel}</span>
      ) : null}
    </div>
  );
}

export function OcrUploader({
  disabled,
  onAskSabi,
}: {
  disabled: boolean;
  onAskSabi: (prompt: string) => void;
}) {
  const ocr = useOcrUploader();
  return (
    <div className={styles.ocrBox}>
      <OcrPickerBar
        disabled={disabled}
        statusText={ocr.statusText}
        quota={ocr.quota}
        onPickFile={(file) => void ocr.handleFile(file)}
      />
      <div role="status" aria-live="polite">
        {ocr.error ? <p className={styles.composerError}>{ocr.error}</p> : null}
      </div>
      {ocr.result ? (
        <OcrResultCard
          result={ocr.result}
          onAskSabi={onAskSabi}
          onClear={() => ocr.setResult(null)}
        />
      ) : null}
    </div>
  );
}
