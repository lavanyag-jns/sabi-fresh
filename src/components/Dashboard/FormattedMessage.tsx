"use client";

import { Fragment } from "react";
import { sanitizeChatText } from "@/lib/ai/format";
import styles from "./DashboardShell.module.css";

type Block =
  | { kind: "title"; text: string }
  | { kind: "heading"; text: string }
  | { kind: "subheading"; text: string }
  | { kind: "paragraph"; text: string }
  | { kind: "ol"; items: string[] }
  | { kind: "ul"; items: string[] };

const NUMBERED_RE = /^\d+\.\s+(.+)$/;
const BULLET_RE = /^-\s+(.+)$/;

function pushListItem(
  blocks: Block[],
  kind: "ol" | "ul",
  itemText: string
): void {
  const prev = blocks[blocks.length - 1];
  if (prev && prev.kind === kind) {
    prev.items.push(itemText);
  } else {
    blocks.push({ kind, items: [itemText] });
  }
}

function classifyLine(blocks: Block[], line: string): void {
  if (line.startsWith("### ")) {
    blocks.push({ kind: "subheading", text: line.slice(4).trim() });
  } else if (line.startsWith("## ")) {
    blocks.push({ kind: "heading", text: line.slice(3).trim() });
  } else if (line.startsWith("# ")) {
    blocks.push({ kind: "title", text: line.slice(2).trim() });
  } else if (NUMBERED_RE.test(line)) {
    pushListItem(blocks, "ol", line.replace(NUMBERED_RE, "$1").trim());
  } else if (BULLET_RE.test(line)) {
    pushListItem(blocks, "ul", line.replace(BULLET_RE, "$1").trim());
  } else {
    blocks.push({ kind: "paragraph", text: line });
  }
}

function parseBlocks(raw: string): Block[] {
  const blocks: Block[] = [];
  const lines = sanitizeChatText(raw).split("\n");
  for (const rawLine of lines) {
    const line = rawLine.trim();
    if (!line) continue;
    classifyLine(blocks, line);
  }
  return blocks;
}

function renderInlineEmphasis(text: string) {
  const parts = text.split(/(__[^_]+__)/g);
  return parts.map((part, i) => {
    if (part.startsWith("__") && part.endsWith("__") && part.length > 4) {
      return <strong key={i}>{part.slice(2, -2)}</strong>;
    }
    return <Fragment key={i}>{part.replace(/__/g, "")}</Fragment>;
  });
}

function renderHeading(
  block: Extract<Block, { kind: "title" | "heading" | "subheading" }>,
  index: number
) {
  const content = renderInlineEmphasis(block.text);
  if (block.kind === "title") {
    return (
      <h2 key={index} className={styles.docTitle}>
        {content}
      </h2>
    );
  }
  if (block.kind === "heading") {
    return (
      <h3 key={index} className={styles.docHeading}>
        {content}
      </h3>
    );
  }
  return (
    <h4 key={index} className={styles.docSubheading}>
      {content}
    </h4>
  );
}

function renderBlock(block: Block, index: number) {
  if (
    block.kind === "title" ||
    block.kind === "heading" ||
    block.kind === "subheading"
  ) {
    return renderHeading(block, index);
  }
  if (block.kind === "ol") {
    return (
      <ol key={index} className={styles.docList}>
        {block.items.map((item, idx) => (
          <li key={idx}>{renderInlineEmphasis(item)}</li>
        ))}
      </ol>
    );
  }
  if (block.kind === "ul") {
    return (
      <ul key={index} className={styles.docList}>
        {block.items.map((item, idx) => (
          <li key={idx}>{renderInlineEmphasis(item)}</li>
        ))}
      </ul>
    );
  }
  return (
    <p key={index} className={styles.docParagraph}>
      {renderInlineEmphasis(block.text)}
    </p>
  );
}

export function FormattedMessage({ text }: { text: string }) {
  const blocks = parseBlocks(text);
  return <div className={styles.docBody}>{blocks.map(renderBlock)}</div>;
}
