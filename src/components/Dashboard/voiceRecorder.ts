import { dashboardContent } from "@/content/dashboard";

export const MAX_RECORDING_SECONDS = 60;
const MIN_RECORDING_BYTES = 100;
const SPEECH_BITRATE_BPS = 24_000;

export function pickOptimalAudioMime(): string {
  if (typeof MediaRecorder === "undefined") return "audio/webm";
  const candidates = [
    "audio/webm;codecs=opus",
    "audio/webm",
    "audio/ogg;codecs=opus",
    "audio/mp4",
  ];
  return (
    candidates.find((m) => MediaRecorder.isTypeSupported(m)) ?? "audio/webm"
  );
}

export function createSpeechRecorder(stream: MediaStream): MediaRecorder {
  const mimeType = pickOptimalAudioMime();
  try {
    return new MediaRecorder(stream, {
      mimeType,
      audioBitsPerSecond: SPEECH_BITRATE_BPS,
    });
  } catch {
    return new MediaRecorder(stream);
  }
}

export async function requestMicrophoneStream(): Promise<
  { ok: true; stream: MediaStream } | { ok: false; error: string }
> {
  if (
    typeof navigator === "undefined" ||
    !navigator.mediaDevices?.getUserMedia
  ) {
    return { ok: false, error: dashboardContent.voiceUnsupportedError };
  }
  try {
    const stream = await navigator.mediaDevices.getUserMedia({
      audio: {
        channelCount: 1,
        echoCancellation: true,
        noiseSuppression: true,
      },
    });
    return { ok: true, stream };
  } catch {
    return { ok: false, error: dashboardContent.voicePermissionError };
  }
}

export function stopMediaStream(stream: MediaStream | null): void {
  stream?.getTracks().forEach((t) => t.stop());
}

export interface ActiveVoiceSession {
  stop: () => void;
  abort: () => void;
}

function startCountdownTimer(
  startedAt: number,
  onTick: (secs: number) => void,
  onLimit: () => void
) {
  const id = window.setInterval(() => {
    const secs = Math.floor((Date.now() - startedAt) / 1000);
    onTick(secs);
    if (secs >= MAX_RECORDING_SECONDS) onLimit();
  }, 500);
  return () => window.clearInterval(id);
}

export async function beginVoiceSession(callbacks: {
  onTick: (seconds: number) => void;
  onAudioReady: (blob: Blob, durationSeconds: number) => void;
  onError: (message: string) => void;
}): Promise<ActiveVoiceSession | null> {
  const mic = await requestMicrophoneStream();
  if (!mic.ok) {
    callbacks.onError(mic.error);
    return null;
  }
  const recorder = createSpeechRecorder(mic.stream);
  const chunks: Blob[] = [];
  const startedAt = Date.now();
  let aborted = false;
  let clearTimer: () => void = () => {};

  const stop = () => {
    clearTimer();
    if (recorder.state !== "inactive") recorder.stop();
  };
  const abort = () => {
    aborted = true;
    stop();
    stopMediaStream(mic.stream);
  };

  recorder.ondataavailable = (ev) => {
    if (ev.data.size > 0) chunks.push(ev.data);
  };
  recorder.onstop = () => {
    clearTimer();
    stopMediaStream(mic.stream);
    if (aborted) return;
    const secs = Math.max(1, Math.round((Date.now() - startedAt) / 1000));
    const blob = new Blob(chunks, { type: recorder.mimeType || "audio/webm" });
    callbacks.onAudioReady(blob, secs);
  };

  recorder.start(500);
  clearTimer = startCountdownTimer(startedAt, callbacks.onTick, stop);
  return { stop, abort };
}

function buildVoiceFormData(blob: Blob, durationSeconds: number): FormData {
  const mime = blob.type || "audio/webm";
  const ext = mime.includes("mp4") ? "m4a" : "webm";
  const form = new FormData();
  form.append("audio", new File([blob], `voice.${ext}`, { type: mime }));
  form.append(
    "durationSeconds",
    String(Math.min(MAX_RECORDING_SECONDS, durationSeconds))
  );
  return form;
}

export async function transcribeVoiceBlob(
  blob: Blob,
  durationSeconds: number
): Promise<{ ok: true; text: string } | { ok: false; error: string }> {
  if (blob.size < MIN_RECORDING_BYTES || durationSeconds <= 0) {
    return { ok: false, error: dashboardContent.voiceEmptyError };
  }
  try {
    const res = await fetch("/api/voice/transcribe", {
      method: "POST",
      body: buildVoiceFormData(blob, durationSeconds),
    });
    const data = (await res.json().catch(() => ({}))) as {
      text?: string;
      error?: string;
    };
    if (!res.ok) {
      return {
        ok: false,
        error: data.error ?? dashboardContent.voiceFailedError,
      };
    }
    const text = data.text?.trim() ?? "";
    if (!text) return { ok: false, error: dashboardContent.voiceEmptyError };
    return { ok: true, text };
  } catch {
    return { ok: false, error: dashboardContent.voiceFailedError };
  }
}
