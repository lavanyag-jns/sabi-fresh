"use client";

import Link from "next/link";
import { useState, type FormEvent } from "react";
import { dashboardContent } from "@/content/dashboard";
import { formatPlainCopy } from "@/lib/ai/format";
import { FormattedMessage } from "./FormattedMessage";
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

async function readStreamedChat(
  messages: Message[],
  onChunk: (accumulated: string) => void
): Promise<{ ok: true; text: string } | { ok: false; error: string }> {
  const res = await fetch("/api/chat", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      messages: messages.map(({ role, text }) => ({ role, text })),
    }),
  });
  if (!res.ok) {
    const data = (await res.json().catch(() => ({}))) as { error?: string };
    return { ok: false, error: data.error ?? dashboardContent.providerError };
  }
  if (!res.body) {
    const text = await res.text();
    onChunk(text);
    return { ok: true, text };
  }
  const reader = res.body.getReader();
  const decoder = new TextDecoder();
  let accumulated = "";
  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    accumulated += decoder.decode(value, { stream: true });
    onChunk(accumulated);
  }
  accumulated += decoder.decode();
  onChunk(accumulated);
  return { ok: true, text: accumulated };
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
    const plain = formatPlainCopy(msg.text);
    await navigator.clipboard?.writeText(plain).catch(() => undefined);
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
      {msg.role === "model" ? (
        <FormattedMessage text={msg.text} />
      ) : (
        <p className={styles.messageText}>{msg.text}</p>
      )}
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
    const userMsg: Message = { id: `u-${Date.now()}`, role: "user", text };
    const replyId = `m-${Date.now() + 1}`;
    const next = [...messages, userMsg];
    setMessages(next);
    setInput("");
    setError("");
    setSending(true);
    const updateReply = (accumulated: string) => {
      setMessages([
        ...next,
        { id: replyId, role: "model", text: accumulated, sourceChecked: false },
      ]);
    };
    const res = await readStreamedChat(next, updateReply).catch(() => ({
      ok: false as const,
      error: dashboardContent.providerError,
    }));
    setSending(false);
    if (!res.ok) setError(res.error);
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
