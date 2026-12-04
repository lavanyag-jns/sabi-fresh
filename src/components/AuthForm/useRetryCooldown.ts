"use client";

import { useEffect, useState } from "react";
import { authContent } from "@/content/auth";

export type CooldownTarget = "code" | "submit";

interface CooldownState {
  target: CooldownTarget | null;
  seconds: number;
  baseMessage: string;
}

const IDLE_COOLDOWN: CooldownState = {
  target: null,
  seconds: 0,
  baseMessage: "",
};

export function formatCooldownMessage(
  baseMessage: string,
  seconds: number
): string {
  const unit = seconds === 1 ? authContent.secondUnit : authContent.secondsUnit;
  return `${baseMessage} ${authContent.retryInPrefix} ${seconds} ${unit}`;
}

export function useRetryCooldown() {
  const [state, setState] = useState<CooldownState>(IDLE_COOLDOWN);
  const isActive = state.seconds > 0;

  useEffect(() => {
    if (!isActive) return;
    const timer = window.setInterval(() => {
      setState((prev) =>
        prev.seconds <= 1
          ? IDLE_COOLDOWN
          : { ...prev, seconds: prev.seconds - 1 }
      );
    }, 1000);
    return () => window.clearInterval(timer);
  }, [isActive]);

  const applyFailure = (
    target: CooldownTarget,
    message: string,
    retryAfterSeconds?: number
  ): string => {
    if (retryAfterSeconds && retryAfterSeconds > 0) {
      setState({ target, seconds: retryAfterSeconds, baseMessage: message });
      return "";
    }
    return message;
  };

  const clear = () => setState(IDLE_COOLDOWN);

  const notice =
    state.seconds > 0
      ? formatCooldownMessage(state.baseMessage, state.seconds)
      : "";

  return {
    isCodeCooling: state.target === "code" && state.seconds > 0,
    isSubmitCooling: state.target === "submit" && state.seconds > 0,
    notice,
    applyFailure,
    clear,
  };
}

export function formatMinutesSeconds(totalSeconds: number): string {
  const safe = Math.max(0, totalSeconds);
  const mins = Math.floor(safe / 60);
  const secs = String(safe % 60).padStart(2, "0");
  return `${mins}:${secs}`;
}

export function useCodeExpiryTimer() {
  const [secondsLeft, setSecondsLeft] = useState<number | null>(null);
  const isRunning = secondsLeft !== null && secondsLeft > 0;

  useEffect(() => {
    if (!isRunning) return;
    const timer = window.setInterval(() => {
      setSecondsLeft((prev) => (prev !== null && prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => window.clearInterval(timer);
  }, [isRunning]);

  const start = (seconds = 120) => setSecondsLeft(seconds);

  const label =
    secondsLeft === null
      ? ""
      : secondsLeft > 0
        ? `${authContent.codeExpiresPrefix} ${formatMinutesSeconds(secondsLeft)}`
        : authContent.codeExpiredNotice;

  return { label, start };
}
