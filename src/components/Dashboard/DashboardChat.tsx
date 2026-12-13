"use client";

import Link from "next/link";
import { useState, type FormEvent } from "react";
import { dashboardContent } from "@/content/dashboard";
import { formatPlainCopy } from "@/lib/ai/format";
import {
  readStreamedChat,
  type ChatMessage,
  type ChatMode,
  type StreamMeta,
} from "./chatStream";
import { FormattedMessage } from "./FormattedMessage";
import { OcrUploader } from "./OcrUploader";
import { VoiceMicButton } from "./VoiceMicButton";
import styles from "./DashboardShell.module.css";

const EXAMPLE_QUESTIONS = [
  dashboardContent.exampleOne,
  dashboardContent.exampleTwo,
  dashboardContent.exampleThree,
];

const MODES: readonly [ChatMode, string][] = [
  ["auto", dashboardContent.providerAuto],
  ["gemini", dashboardContent.providerGemini],
  ["deepseek", dashboardContent.providerDeepSeek],
];

function getProviderBadge(msg: ChatMessage): string | null {
  if (msg.provider === "deepseek") {
    return msg.tier === "complex"
      ? dashboardContent.routedDeepSeekComplex
      : dashboardContent.providerDeepSeek;
  }
  if (msg.provider === "gemini") {
    return msg.tier === "easy"
      ? dashboardContent.routedGeminiEasy
      : dashboardContent.providerGemini;
  }
  return null;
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

function MessageMeta({ msg }: { msg: ChatMessage }) {
  const [copied, setCopied] = useState(false);
  const providerBadge = getProviderBadge(msg);
  const handleCopy = async () => {
    const plain = formatPlainCopy(msg.text);
    await navigator.clipboard?.writeText(plain).catch(() => undefined);
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1500);
  };
  return (
    <div className={styles.messageMeta}>
      {providerBadge ? (
        <span className={styles.badge}>{providerBadge}</span>
      ) : null}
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
  );
}

function MessageCard({ msg }: { msg: ChatMessage }) {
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
      {msg.role === "model" ? <MessageMeta msg={msg} /> : null}
    </article>
  );
}

interface ChatComposerProps {
  input: string;
  sending: boolean;
  error: string;
  mode: ChatMode;
  onModeChange: (next: ChatMode) => void;
  onInputChange: (value: string) => void;
  onVoiceError: (message: string) => void;
  onSubmit: (e: FormEvent) => void;
}

function ModeToggle({ p }: { p: ChatComposerProps }) {
  return (
    <div
      role="group"
      aria-label={dashboardContent.providerGroupAria}
      className={styles.providerToggle}
    >
      {MODES.map(([id, label]) => (
        <button
          key={id}
          type="button"
          className={
            p.mode === id
              ? `${styles.providerBtn} ${styles.providerBtnActive}`
              : styles.providerBtn
          }
          aria-pressed={p.mode === id}
          disabled={p.sending}
          onClick={() => p.onModeChange(id)}
        >
          {label}
        </button>
      ))}
    </div>
  );
}

function ComposerInputRow({ p }: { p: ChatComposerProps }) {
  const btnText = p.sending
    ? dashboardContent.sendingButton
    : dashboardContent.sendButton;
  const handleTranscript = (text: string) => {
    const base = p.input.trim();
    p.onInputChange(base ? `${base} ${text}` : text);
  };
  return (
    <div className={styles.composerRow}>
      <div className={styles.composerInputWrap}>
        <input
          id="dashboard-prompt"
          type="text"
          className={styles.composerInput}
          value={p.input}
          onChange={(e) => p.onInputChange(e.target.value)}
          disabled={p.sending}
        />
        <VoiceMicButton
          disabled={p.sending}
          onTranscript={handleTranscript}
          onError={p.onVoiceError}
        />
      </div>
      <button
        type="submit"
        className={styles.sendBtn}
        disabled={p.sending || !p.input.trim()}
      >
        {btnText}
      </button>
    </div>
  );
}

function ChatComposer(p: ChatComposerProps) {
  const noteText =
    p.mode === "auto"
      ? dashboardContent.autoRouteHint
      : dashboardContent.composerNote;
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
        <ModeToggle p={p} />
      </div>
      <div role="status" aria-live="polite">
        {p.error ? <p className={styles.composerError}>{p.error}</p> : null}
      </div>
      <ComposerInputRow p={p} />
      <p className={styles.composerNote}>{noteText}</p>
    </form>
  );
}

function buildTurn(prev: ChatMessage[], text: string) {
  const now = Date.now();
  const next: ChatMessage[] = [...prev, { id: `u-${now}`, role: "user", text }];
  const withReply = (acc: string, meta: StreamMeta): ChatMessage[] => [
    ...next,
    {
      id: `m-${now + 1}`,
      role: "model",
      text: acc,
      sourceChecked: false,
      provider: meta.provider,
      tier: meta.tier,
    },
  ];
  return { next, withReply };
}

function useDashboardChat() {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState("");
  const [sending, setSending] = useState(false);
  const [error, setError] = useState("");
  const [mode, setMode] = useState<ChatMode>("auto");

  const sendText = async (raw: string) => {
    const text = raw.trim();
    if (!text || sending) return;
    const { next, withReply } = buildTurn(messages, text);
    setMessages(next);
    setInput("");
    setError("");
    setSending(true);
    const res = await readStreamedChat(mode, next, (a, m) =>
      setMessages(withReply(a, m))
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
    setError,
    mode,
    setMode,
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
      <OcrUploader
        disabled={chat.sending}
        onAskSabi={(prompt) => void chat.sendText(prompt)}
      />
      <ChatComposer
        input={chat.input}
        sending={chat.sending}
        error={chat.error}
        mode={chat.mode}
        onModeChange={chat.setMode}
        onInputChange={chat.setInput}
        onVoiceError={chat.setError}
        onSubmit={handleSubmit}
      />
    </>
  );
}
