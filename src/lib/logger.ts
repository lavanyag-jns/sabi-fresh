// PRD §4.1 Privacy
export type LogLevel = "info" | "warn" | "error";

export interface LogRecord {
  ts: string;
  level: LogLevel;
  event: string;
  fields: Record<string, string | number | boolean | null>;
}

type LogSink = (record: LogRecord) => void;

const BLOCKED_KEYS = new Set([
  "email",
  "phone",
  "phonenumber",
  "contact",
  "message",
  "messagetext",
  "text",
  "prompt",
  "card",
  "cardnumber",
  "pan",
  "cvv",
  "secret",
  "token",
  "authorization",
]);

const EMAIL_RE = /[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/gi;
const PHONE_RE = /(?:\+?\d[\d\s()-]{8,}\d)/g;

let customSink: LogSink | null = null;

function sanitizeString(value: string): string {
  return value.replace(EMAIL_RE, "[redacted]").replace(PHONE_RE, "[redacted]");
}

function sanitizeFields(
  fields?: Record<string, unknown>
): Record<string, string | number | boolean | null> {
  if (!fields) return {};
  const clean: Record<string, string | number | boolean | null> = {};
  for (const [key, val] of Object.entries(fields)) {
    if (BLOCKED_KEYS.has(key.toLowerCase())) continue;
    if (val === null || typeof val === "number" || typeof val === "boolean") {
      clean[key] = val;
    } else if (typeof val === "string") {
      clean[key] = sanitizeString(val);
    }
  }
  return clean;
}

export function logEvent(
  level: LogLevel,
  event: string,
  fields?: Record<string, unknown>
): LogRecord {
  const record: LogRecord = {
    ts: new Date().toISOString(),
    level,
    event: sanitizeString(event),
    fields: sanitizeFields(fields),
  };
  if (customSink) {
    customSink(record);
  } else {
    process.stdout.write(`${JSON.stringify(record)}\n`);
  }
  return record;
}

export function logInfo(event: string, fields?: Record<string, unknown>) {
  return logEvent("info", event, fields);
}

export function logWarn(event: string, fields?: Record<string, unknown>) {
  return logEvent("warn", event, fields);
}

export function logError(event: string, fields?: Record<string, unknown>) {
  return logEvent("error", event, fields);
}

export function setLogSinkForTest(sink: LogSink | null): void {
  customSink = sink;
}
