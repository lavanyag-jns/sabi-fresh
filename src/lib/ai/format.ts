// PRD F-02

export function sanitizeChatText(raw: string): string {
  return raw
    .replace(/\r\n/g, "\n")
    .replace(/^\s*\*\s+/gm, "- ")
    .replace(/\*\*([^*]+)\*\*/g, "__$1__")
    .replace(/\*/g, "")
    .replace(/\s*[\u2014\u2013]\s*/g, ", ")
    .replace(/,\s*,+/g, ",");
}

export function formatPlainCopy(raw: string): string {
  return sanitizeChatText(raw)
    .replace(/^#{1,3}\s+/gm, "")
    .replace(/__([^_]+)__/g, "$1")
    .trim();
}
