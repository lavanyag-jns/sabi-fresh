# Plan: Chat Route Connected to Gemini GenAI SDK (F-02)

- **Feature & Rule IDs:** PRD §3.2 F-02; §3.3 R1, R5, R6, R7, R8, R9, R11, R12, R16, R18; §3.4 S4, S17.
- **Files to Create / Update:**
  - `src/lib/chat-schemas.ts` — Zod validation for multi-turn chat requests (`messages`: 1–30 turns, trimmed, max 4000 chars, last turn `"user"`).
  - `src/app/api/chat/route.ts` — `POST /api/chat` with CSRF origin guard, server-side session auth (`401`), PostgreSQL rate limit (`429`), Zod validation (`400`), and `@google/genai` reply via `composeChatAnswer` (`sourceChecked: false`, `Cache-Control: no-store`, `503` on provider error).
  - `src/content/dashboard.ts` — user-facing chat labels, `"Not source-checked"`, `"Check with sources"`, `"Copy"`, `"Copied"`, error strings (reading grade ≤ 8).
  - `src/components/Dashboard/DashboardChat.tsx` + `DashboardShell.tsx` + `DashboardShell.module.css` — interactive chat area connected to `POST /api/chat`, clickable example questions, `"Not source-checked"` label, `"Check with sources"` button, and 1-tap `"Copy"` button.
  - `tests/unit/f-02-chat-route.test.ts` & `tests/e2e/dashboard.e2e.ts` — offline mocked unit + E2E tests (0 paid calls).
- **Paid calls needed:** None.
