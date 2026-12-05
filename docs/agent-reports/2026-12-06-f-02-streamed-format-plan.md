# Plan: Streamed Structured Chat Output (No Asterisks, No Em Dashes, No Fluff) (F-02)

- **Feature & Rule IDs:** PRD §3.2 F-02; §3.3 R1, R5, R6, R7, R8, R9, R11, R12, R16, R18.
- **Files to Create / Update:**
  - `src/lib/ai/format.ts` — deterministic sanitizer (`sanitizeChatText`, `formatPlainCopy`) removing all `*` and em/en dashes (`—`, `–`), converting `**bold**` to `__bold__` and `* item` to `- item`, and preserving headings, paragraphs, numbered lists, and bullet lists.
  - `src/lib/prompts/chat-base.ts` — add strict no-fluff, no-asterisks, no-em-dashes, structured heading/paragraph/emphasis/list instructions.
  - `src/app/api/chat/route.ts` — stream sanitized chunks live via `streamChatReply` (`text/plain; charset=utf-8`, `Cache-Control: no-store`, `X-Sabi-Source-Checked: false`).
  - `src/components/Dashboard/FormattedMessage.tsx`, `DashboardChat.tsx`, `DashboardShell.module.css` — stream chunks live into the UI and render headings, standard paragraphs, `<strong>` emphasis, `<ol>` numbered lists, and `<ul>` bullet lists.
  - `tests/unit/f-02-format.test.ts`, `tests/unit/f-02-chat-route.test.ts`, `tests/e2e/dashboard.e2e.ts`.
- **Paid calls needed:** None.
