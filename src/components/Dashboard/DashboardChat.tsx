"use client";

import Link from "next/link";
import { useState, type FormEvent } from "react";
import { dashboardContent } from "@/content/dashboard";
import { formatPlainCopy } from "@/lib/ai/format";
import { FormattedMessage } from "./FormattedMessage";
import styles from "./DashboardShell.module.css";

type ChatProvider = "gemini" | "deepseek";

interface Message {
  id: string;
  role: "user" | "model";
  text: string;
  sourceChecked?: boolean;
}

const PROVIDER_ENDPOINTS: Record<ChatProvider, string> = {
  gemini: "/api/chat",
  deepseek: "/api/chat/deepseek",
};

const EXAMPLE_QUESTIONS = [
  dashboardContent.exampleOne,
  dashboardContent.exampleTwo,
  dashboardContent.exampleThree,
];

async function readStreamedChat(
  endpoint: string,
  messages: Message[],
  onChunk: (accumulated: string) => void
): Promise<{ ok: true; text: string } | { ok: false; error: string }> {
  const res = await fetch(endpoint, {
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
  provider: ChatProvider;
  onProviderChange: (next: ChatProvider) => void;
  onInputChange: (value: string) => void;
  onSubmit: (e: FormEvent) => void;
}

const PROVIDERS: readonly [ChatProvider, string][] = [
  ["gemini", dashboardContent.providerGemini],
  ["deepseek", dashboardContent.providerDeepSeek],
];

function ProviderToggle({ p }: { p: ChatComposerProps }) {
  return (
    <div
      role="group"
      aria-label={dashboardContent.providerGroupAria}
      className={styles.providerToggle}
    >
      {PROVIDERS.map(([id, label]) => (
        <button
          key={id}
          type="button"
          className={
            p.provider === id
              ? `${styles.providerBtn} ${styles.providerBtnActive}`
              : styles.providerBtn
          }
          aria-pressed={p.provider === id}
          disabled={p.sending}
          onClick={() => p.onProviderChange(id)}
        >
          {label}
        </button>
      ))}
    </div>
  );
}

function ChatComposer(p: ChatComposerProps) {
  const btnText = p.sending
    ? dashboardContent.sendingButton
    : dashboardContent.sendButton;
  return (
    <form
      className={styles.composer}
      aria-label={dashboardContent.composerFormAria}
      onSubmit={p.onSubmit}
    >
      <div className={styles.composerHeader}>
        <label htmlFor="dashboard-prompt" className={styles.composerLabel}>
          {dashboardContent.composerLabel}
        </label>
        <ProviderToggle p={p} />
      </div>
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
          {btnText}
        </button>
      </div>
      <p className={styles.composerNote}>{dashboardContent.composerNote}</p>
    </form>
  );
}

function safeStreamChat(
  endpoint: string,
  messages: Message[],
  onChunk: (acc: string) => void
) {
  return readStreamedChat(endpoint, messages, onChunk).catch(() => ({
    ok: false as const,
    error: dashboardContent.providerError,
  }));
}

function buildTurn(prev: Message[], text: string) {
  const now = Date.now();
  const next: Message[] = [...prev, { id: `u-${now}`, role: "user", text }];
  const withReply = (acc: string): Message[] => [
    ...next,
    { id: `m-${now + 1}`, role: "model", text: acc, sourceChecked: false },
  ];
  return { next, withReply };
}

function useDashboardChat() {
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState("");
  const [sending, setSending] = useState(false);
  const [error, setError] = useState("");
  const [provider, setProvider] = useState<ChatProvider>("gemini");

  const sendText = async (raw: string) => {
    const text = raw.trim();
    if (!text || sending) return;
    const { next, withReply } = buildTurn(messages, text);
    setMessages(next);
    setInput("");
    setError("");
    setSending(true);
    const url = PROVIDER_ENDPOINTS[provider];
    const res = await safeStreamChat(url, next, (a) =>
      setMessages(withReply(a))
    );
    setSending(false);
    if (!res.ok) setError(res.error);
  };

  return {
    messages,
    input,
    setInput,
    sending,
    error,
    provider,
    setProvider,
    sendText,
  };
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
        provider={chat.provider}
        onProviderChange={chat.setProvider}
        onInputChange={chat.setInput}
        onSubmit={handleSubmit}
      />
    </>
  );
}
