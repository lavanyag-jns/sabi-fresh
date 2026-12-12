"use client";

import { useEffect, useRef, useState, type ChangeEvent } from "react";
import { dashboardContent } from "@/content/dashboard";
import {
  shrinkFilesToQueue,
  uploadQueuedBatch,
  type OcrResultState,
  type QueuedImage,
  type QuotaInfo,
} from "./ocrQueue";
import styles from "./DashboardShell.module.css";

function useInitialQuota() {
  const [quota, setQuota] = useState<QuotaInfo | null>(null);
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
  return { quota, setQuota };
}

function useOcrQueue() {
  const [queue, setQueue] = useState<QueuedImage[]>([]);
  const append = (added: QueuedImage[]) => setQueue((p) => [...p, ...added]);
  const removeItem = (id: string) => {
    setQueue((prev) => {
      const target = prev.find((i) => i.id === id);
      if (target) URL.revokeObjectURL(target.previewUrl);
      return prev.filter((i) => i.id !== id);
    });
  };
  const clearQueue = () => {
    queue.forEach((i) => URL.revokeObjectURL(i.previewUrl));
    setQueue([]);
  };
  return { queue, setQueue, append, removeItem, clearQueue };
}

function toBatchOutcome(texts: string[], error: string) {
  if (texts.length > 0) {
    return {
      error,
      result: { count: texts.length, extractedText: texts.join("\n\n") },
    };
  }
  return { error: error || dashboardContent.ocrNoTextError, result: null };
}

function useOcrUploader() {
  const { quota, setQuota } = useInitialQuota();
  const q = useOcrQueue();
  const [statusText, setStatusText] = useState("");
  const [error, setError] = useState("");
  const [result, setResult] = useState<OcrResultState | null>(null);

  const addFiles = async (files: File[]) => {
    setError("");
    setStatusText(dashboardContent.ocrShrinking);
    const { added, firstError } = await shrinkFilesToQueue(files);
    setStatusText("");
    if (added.length > 0) q.append(added);
    if (firstError) setError(firstError);
  };

  const sendQueue = async () => {
    if (q.queue.length === 0) return;
    setError("");
    setStatusText(dashboardContent.ocrReading);
    const batch = await uploadQueuedBatch(q.queue);
    setStatusText("");
    if (batch.quota) setQuota(batch.quota);
    q.setQueue(batch.remaining);
    const out = toBatchOutcome(batch.texts, batch.error);
    if (out.error) setError(out.error);
    if (out.result) setResult(out.result);
  };

  return {
    quota,
    queue: q.queue,
    statusText,
    error,
    result,
    setResult,
    addFiles,
    removeItem: q.removeItem,
    clearQueue: q.clearQueue,
    sendQueue,
  };
}

interface OcrPickerProps {
  disabled: boolean;
  statusText: string;
  quota: QuotaInfo | null;
  onPickFiles: (files: File[]) => void;
}

function OcrPickerBar(p: OcrPickerProps) {
  const inputRef = useRef<HTMLInputElement | null>(null);
  const onChange = (e: ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files ?? []);
    e.target.value = "";
    if (files.length > 0) p.onPickFiles(files);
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
        multiple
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

function OcrQueueItem({
  item,
  busy,
  onRemove,
}: {
  item: QueuedImage;
  busy: boolean;
  onRemove: (id: string) => void;
}) {
  return (
    <li className={styles.ocrItem}>
      <div className={styles.ocrItemMeta}>
        <img
          src={item.previewUrl}
          alt={item.fileName}
          className={styles.ocrThumb}
        />
        <p className={styles.ocrFileName}>
          {`${item.fileName} (${item.sizeKb} KB, ${item.width}px)`}
        </p>
      </div>
      <button
        type="button"
        className={styles.metaAction}
        disabled={busy}
        onClick={() => onRemove(item.id)}
      >
        {dashboardContent.ocrRemoveBtn}
      </button>
    </li>
  );
}

interface OcrQueueProps {
  items: QueuedImage[];
  busy: boolean;
  onRemove: (id: string) => void;
  onClearAll: () => void;
  onSendAll: () => void;
}

function OcrQueueList(p: OcrQueueProps) {
  return (
    <div className={styles.ocrResult}>
      <p className={styles.badge}>
        {`${dashboardContent.ocrQueuedHeading} (${p.items.length})`}
      </p>
      <ul className={styles.ocrList}>
        {p.items.map((item) => (
          <OcrQueueItem
            key={item.id}
            item={item}
            busy={p.busy}
            onRemove={p.onRemove}
          />
        ))}
      </ul>
      <div className={styles.ocrBar}>
        <button
          type="button"
          className={styles.metaAction}
          disabled={p.busy}
          onClick={p.onSendAll}
        >
          {dashboardContent.ocrSendAllBtn}
        </button>
        <button
          type="button"
          className={styles.metaAction}
          disabled={p.busy}
          onClick={p.onClearAll}
        >
          {dashboardContent.ocrClearAllBtn}
        </button>
      </div>
    </div>
  );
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
        {`${dashboardContent.ocrResultHeading} (${result.count})`}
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

export function OcrUploader({
  disabled,
  onAskSabi,
}: {
  disabled: boolean;
  onAskSabi: (prompt: string) => void;
}) {
  const ocr = useOcrUploader();
  const busy = disabled || Boolean(ocr.statusText);
  return (
    <div className={styles.ocrBox}>
      <OcrPickerBar
        disabled={disabled}
        statusText={ocr.statusText}
        quota={ocr.quota}
        onPickFiles={(files) => void ocr.addFiles(files)}
      />
      <div role="status" aria-live="polite">
        {ocr.error ? <p className={styles.composerError}>{ocr.error}</p> : null}
      </div>
      {ocr.queue.length > 0 ? (
        <OcrQueueList
          items={ocr.queue}
          busy={busy}
          onRemove={ocr.removeItem}
          onClearAll={ocr.clearQueue}
          onSendAll={() => void ocr.sendQueue()}
        />
      ) : null}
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
