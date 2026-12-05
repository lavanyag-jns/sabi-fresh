# Plan: Install `@google/genai` SDK & Prep Codebase for Gemini Integration (F-02)

- **Feature & Rule IDs:** PRD §3.2 F-02; §3.3 R1, R5, R6, R7, R8, R9, R11, R12, R16, R18.
- **Dependency:** `@google/genai` (latest, exact-pinned via `pnpm add -E @google/genai`, approved by Lavanya).
- **Files to Create:**
  - `src/lib/ai/gemini.ts` — server-only Gemini client wrapper (`getGeminiConfig`, `createGeminiClient`, `generateChatReply`, `streamChatReply`) returning safe error values with zero secret or message logging.
  - `src/lib/prompts/chat-base.ts` — base Sabi chat system prompt implementing PRD §3.3 rules for F-02.
  - `tests/unit/f-02-gemini-prep.test.ts` — offline mocked-SDK unit tests + PRD §3.3 rule-ID header check.
- **Paid calls needed:** None (all tests mock `@google/genai`).
