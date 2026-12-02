"use client";

import { useRef, type KeyboardEvent } from "react";
import { authContent } from "@/content/auth";
import styles from "./AuthForm.module.css";

export type AuthMode = "signup" | "login";

const modeTabs: Array<{ id: AuthMode; label: string }> = [
  { id: "signup", label: authContent.signupTab },
  { id: "login", label: authContent.loginTab },
];

function nextTabMode(key: string, current: AuthMode): AuthMode | null {
  if (key === "ArrowRight" || key === "ArrowLeft") {
    return current === "signup" ? "login" : "signup";
  }
  if (key === "Home") return "signup";
  if (key === "End") return "login";
  return null;
}

function TabButton({
  id,
  label,
  selected,
  setRef,
  onSelect,
  onKeyDown,
}: {
  id: AuthMode;
  label: string;
  selected: boolean;
  setRef: (el: HTMLButtonElement | null) => void;
  onSelect: () => void;
  onKeyDown: (e: KeyboardEvent<HTMLButtonElement>) => void;
}) {
  return (
    <button
      ref={setRef}
      id={`auth-tab-${id}`}
      type="button"
      role="tab"
      aria-selected={selected}
      aria-controls="auth-tabpanel"
      tabIndex={selected ? 0 : -1}
      className={
        selected ? `${styles.tabBtn} ${styles.tabBtnActive}` : styles.tabBtn
      }
      onClick={onSelect}
      onKeyDown={onKeyDown}
    >
      {label}
    </button>
  );
}

export function ModeTabs({
  mode,
  onSelect,
}: {
  mode: AuthMode;
  onSelect: (next: AuthMode) => void;
}) {
  const refs = useRef<Record<AuthMode, HTMLButtonElement | null>>({
    signup: null,
    login: null,
  });

  const handleKeyDown = (e: KeyboardEvent<HTMLButtonElement>) => {
    const next = nextTabMode(e.key, mode);
    if (!next) return;
    e.preventDefault();
    onSelect(next);
    refs.current[next]?.focus();
  };

  return (
    <div
      className={styles.tabRow}
      role="tablist"
      aria-label={authContent.modeNavAria}
    >
      {modeTabs.map((tab) => (
        <TabButton
          key={tab.id}
          id={tab.id}
          label={tab.label}
          selected={mode === tab.id}
          setRef={(el) => {
            refs.current[tab.id] = el;
          }}
          onSelect={() => onSelect(tab.id)}
          onKeyDown={handleKeyDown}
        />
      ))}
    </div>
  );
}
