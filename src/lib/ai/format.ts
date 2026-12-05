// PRD F-02

const LEADING_FLUFF_RE =
  /^(?:sure|certainly|of course|absolutely|great question|good question|here is|here's)[^.\n!]*[.!:]\s*/i;

export function sanitizeChatText(raw: string): string {
  return raw
    .replace(/\r\n/g, "\n")
    .replace(LEADING_FLUFF_RE, "")
    .replace(/^#{4,6}\s+/gm, "### ")
    .replace(/^\s*[\*\u2022]\s+/gm, "- ")
    .replace(/^(\s*\d+)\)\s+/gm, "$1. ")
    .replace(/\*\*([^*\n]+)\*\*/g, "__$1__")
    .replace(/\*/g, "")
    .replace(/\s*(?:[\u2014\u2013]|--)\s*/g, ", ")
    .replace(/,\s*,+/g, ",");
}

export function formatPlainCopy(raw: string): string {
  return sanitizeChatText(raw)
    .replace(/^#{1,3}\s+/gm, "")
    .replace(/__([^_]+)__/g, "$1")
    .replace(/__/g, "")
    .trim();
}
