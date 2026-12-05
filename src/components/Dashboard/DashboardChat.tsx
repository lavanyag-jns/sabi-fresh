"use client";

import Link from "next/link";
import { useState, type FormEvent } from "react";
import { dashboardContent } from "@/content/dashboard";
import styles from "./DashboardShell.module.css";

interface Message {
  id: string;
  role: "user" | "model";
  text: string;
  sourceChecked?: boolean;
}

const EXAMPLE_QUESTIONS = [
  dashboardContent.exampleOne,
  dashboardContent.exampleTwo,
  dashboardContent.exampleThree,
];

async function postChatMessages(messages: Message[]) {
  const res = await fetch("/api/chat", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      messages: messages.map(({ role, text }) => ({ role, text })),
    }),
  });
  const data = (await res.json()) as {
    reply?: string;
    sourceChecked?: boolean;
    error?: string;
  };
  if (!res.ok || !data.reply) {
    return {
      ok: false as const,
      error: data.error ?? dashboardContent.providerError,
    };
  }
  return {
    ok: true as const,
    reply: data.reply,
    sourceChecked: data.sourceChecked ?? false,
  };
}

function EmptyState({ onPickExample }: { onPickExample: (q: string) => void }) {
  return (
    <section className={styles.emptyState}>
      <h1 className={styles.heading}>{dashboardContent.emptyHeading}</h1>
      <p className={styles.subtitle}>{dashboardContent.emptySubtitle}</p>
      <h2 className={styles.examplesTitle}>
        {dashboardContent.examplesHeading}
      </h2>
      <ul className={styles.exampleList}>
        {EXAMPLE_QUESTIONS.map((question) => (
          <li key={question}>
            <button
              type="button"
              className={styles.exampleBtn}
              onClick={() => onPickExample(question)}
            >
              {question}
            </button>
          </li>
        ))}
      </ul>
    </section>
  );
}

function MessageCard({ msg }: { msg: Message }) {
  const [copied, setCopied] = useState(false);
  const handleCopy = async () => {
    await navigator.clipboard?.writeText(msg.text).catch(() => undefined);
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1500);
  };
  return (
    <article className={styles.messageCard}>
      <p className={styles.messageRole}>
        {msg.role === "user"
          ? dashboardContent.userRoleLabel
          : dashboardContent.assistantRoleLabel}
      </p>
      <p className={styles.messageText}>{msg.text}</p>
      {msg.role === "model" ? (
        <div className={styles.messageMeta}>
          <span className={styles.badge}>
            {dashboardContent.notSourceCheckedLabel}
          </span>
          <Link href="/not-built-yet" className={styles.metaAction}>
            {dashboardContent.checkWithSourcesBtn}
          </Link>
          <button
            type="button"
            className={styles.metaAction}
            onClick={() => void handleCopy()}
          >
            {copied ? dashboardContent.copiedBtn : dashboardContent.copyBtn}
          </button>
        </div>
      ) : null}
    </article>
  );
}

interface ChatComposerProps {
  input: string;
  sending: boolean;
  error: string;
  onInputChange: (value: string) => void;
  onSubmit: (e: FormEvent) => void;
}

function ChatComposer(p: ChatComposerProps) {
  return (
    <form
      className={styles.composer}
      aria-label={dashboardContent.composerFormAria}
      onSubmit={p.onSubmit}
    >
      <label htmlFor="dashboard-prompt" className={styles.composerLabel}>
        {dashboardContent.composerLabel}
      </label>
      <div role="status" aria-live="polite">
        {p.error ? <p className={styles.composerError}>{p.error}</p> : null}
      </div>
      <div className={styles.composerRow}>
        <input
          id="dashboard-prompt"
          type="text"
          className={styles.composerInput}
          value={p.input}
          onChange={(e) => p.onInputChange(e.target.value)}
          disabled={p.sending}
        />
        <button
          type="submit"
          className={styles.sendBtn}
          disabled={p.sending || !p.input.trim()}
        >
          {p.sending
            ? dashboardContent.sendingButton
            : dashboardContent.sendButton}
        </button>
      </div>
      <p className={styles.composerNote}>{dashboardContent.composerNote}</p>
    </form>
  );
}

function useDashboardChat() {
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState("");
  const [sending, setSending] = useState(false);
  const [error, setError] = useState("");

  const sendText = async (raw: string) => {
    const text = raw.trim();
    if (!text || sending) return;
    const next: Message[] = [
      ...messages,
      { id: `u-${Date.now()}`, role: "user", text },
    ];
    setMessages(next);
    setInput("");
    setError("");
    setSending(true);
    const res = await postChatMessages(next).catch(() => ({
      ok: false as const,
      error: dashboardContent.providerError,
    }));
    setSending(false);
    if (!res.ok) return setError(res.error);
    const reply: Message = {
      id: `m-${Date.now()}`,
      role: "model",
      text: res.reply,
      sourceChecked: res.sourceChecked,
    };
    setMessages([...next, reply]);
  };

  return { messages, input, setInput, sending, error, sendText };
}

export function DashboardChat() {
  const chat = useDashboardChat();
  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    void chat.sendText(chat.input);
  };

  return (
    <>
      {chat.messages.length === 0 ? (
        <EmptyState onPickExample={(q) => void chat.sendText(q)} />
      ) : (
        <section className={styles.thread} aria-live="polite">
          <h1 className={styles.threadHeading}>
            {dashboardContent.navNewChat}
          </h1>
          {chat.messages.map((m) => (
            <MessageCard key={m.id} msg={m} />
          ))}
        </section>
      )}
      <ChatComposer
        input={chat.input}
        sending={chat.sending}
        error={chat.error}
        onInputChange={chat.setInput}
        onSubmit={handleSubmit}
      />
    </>
  );
}
