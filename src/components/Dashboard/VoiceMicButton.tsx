"use client";

import { useEffect, useRef, useState } from "react";
import { dashboardContent } from "@/content/dashboard";
import {
  beginVoiceSession,
  transcribeVoiceBlob,
  type ActiveVoiceSession,
} from "./voiceRecorder";
import styles from "./DashboardShell.module.css";

interface VoiceMicProps {
  disabled: boolean;
  onTranscript: (text: string) => void;
  onError: (msg: string) => void;
}

function MicIcon({ recording }: { recording: boolean }) {
  if (recording) {
    return (
      <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true">
        <rect x="3" y="3" width="10" height="10" fill="currentColor" />
      </svg>
    );
  }
  return (
    <svg
      width="16"
      height="16"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      aria-hidden="true"
    >
      <rect x="9" y="2" width="6" height="12" rx="3" />
      <path d="M5 10a7 7 0 0 0 14 0" />
      <line x1="12" y1="17" x2="12" y2="22" />
      <line x1="8" y1="22" x2="16" y2="22" />
    </svg>
  );
}

function useVoiceRecorder(
  onTranscript: (text: string) => void,
  onError: (msg: string) => void
) {
  const [phase, setPhase] = useState<"idle" | "recording" | "transcribing">(
    "idle"
  );
  const [elapsed, setElapsed] = useState(0);
  const sessionRef = useRef<ActiveVoiceSession | null>(null);

  useEffect(() => () => sessionRef.current?.abort(), []);

  const stopRecording = () => sessionRef.current?.stop();

  const handleAudio = async (blob: Blob, secs: number) => {
    sessionRef.current = null;
    setPhase("transcribing");
    const res = await transcribeVoiceBlob(blob, secs);
    setPhase("idle");
    setElapsed(0);
    if (!res.ok) onError(res.error);
    else onTranscript(res.text);
  };

  const startRecording = async () => {
    onError("");
    const session = await beginVoiceSession({
      onTick: setElapsed,
      onAudioReady: (blob, secs) => void handleAudio(blob, secs),
      onError,
    });
    if (!session) return;
    sessionRef.current = session;
    setElapsed(0);
    setPhase("recording");
  };

  return { phase, elapsed, startRecording, stopRecording };
}

export function VoiceMicButton({
  disabled,
  onTranscript,
  onError,
}: VoiceMicProps) {
  const rec = useVoiceRecorder(onTranscript, onError);
  const isRecording = rec.phase === "recording";
  const isBusy = rec.phase === "transcribing";
  const ariaLabel = isRecording
    ? dashboardContent.voiceStopAria
    : isBusy
      ? dashboardContent.voiceTranscribingAria
      : dashboardContent.voiceStartAria;

  return (
    <button
      type="button"
      className={
        isRecording ? `${styles.micBtn} ${styles.micBtnActive}` : styles.micBtn
      }
      aria-label={ariaLabel}
      aria-pressed={isRecording}
      disabled={disabled || isBusy}
      onClick={() =>
        isRecording ? rec.stopRecording() : void rec.startRecording()
      }
    >
      <MicIcon recording={isRecording} />
      {isRecording ? (
        <span className={styles.micTimer}>{`${rec.elapsed}s`}</span>
      ) : null}
    </button>
  );
}
