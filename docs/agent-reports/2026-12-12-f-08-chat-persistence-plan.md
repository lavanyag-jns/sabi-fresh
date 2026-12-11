# Plan: Chat Persistence and History (F-08, S6)

- **Feature ID:** F-08 (PRD §3.2, §3.4 S4 & S6, §4.1 Privacy & Accessibility)
- **Goal:** Persist every user and assistant chat turn in PostgreSQL server-side during streaming, and provide the S6 History screen to view, search, reopen, rename, and delete past conversations.
- **Permissions requested (AGENTS.md Layer 4 #2 — waiting for Lavanya's approval):**
  1. **Database schema change** in `prisma/schema.prisma`: add `Conversation` and `ChatMessage` tables (plus `conversations Conversation[]` relation on `User`) and apply to local PostgreSQL (`prisma db push` / `prisma generate`).
- **Piece breakdown (to stay within AGENTS.md BD-5 limits):**
  - **Piece 1 (Schema + Persistence Layer + Chat Route Integration):**
    - `prisma/schema.prisma` — add `Conversation` and `ChatMessage` models with `(userId, updatedAt)` and `(conversationId, createdAt)` indexes and `onDelete: Cascade`.
    - `src/lib/chat-history.ts` — server-only CRUD helpers (`createOrAppendUserTurn`, `saveAssistantTurn`, `listConversations`, `getConversationWithMessages`, `renameConversation`, `deleteConversation`) with strict `userId` ownership checks.
    - `src/lib/chat-schemas.ts` — add optional `conversationId` to `chatRequestSchema` plus `renameConversationSchema`.
    - `src/app/api/chat/auto/route.ts`, `src/app/api/chat/route.ts`, `src/app/api/chat/deepseek/route.ts` — persist user turn before streaming, persist sanitized assistant turn on stream finish, return `X-Sabi-Conversation-Id`.
    - `tests/unit/f-08-chat-history.test.ts` — unit + DB integration tests for persistence, ownership isolation, search, rename, delete, and cascade.
  - **Piece 2 (Conversations API + S6 History Screen + Reopen in Dashboard):**
    - `src/app/api/conversations/route.ts` (`GET` list/search) and `src/app/api/conversations/[id]/route.ts` (`GET`, `PATCH` rename, `DELETE`).
    - `src/app/dashboard/history/page.tsx` + `src/components/Dashboard/HistoryList.tsx` + `src/content/dashboard.ts` — S6 History screen with search, open, rename, delete.
    - `src/components/Dashboard/DashboardShell.tsx`, `DashboardChat.tsx`, `chatStream.ts` — wire History sidebar link to `/dashboard/history`, load `/dashboard?chat=<id>`, and pass `conversationId` on follow-up turns.
    - `tests/e2e/f-08-history.e2e.ts` — Playwright E2E + axe accessibility checks for saving, reopening (< 2s), renaming, searching, and deleting (< 5s).
- **Applicable "Done when" lines (PRD §3.2 F-08):**
  - A chat reopens with all messages in under 2 seconds in 95% of test cases.
  - A deleted chat no longer appears in the history list or search within 5 seconds.
- **EC / OQ IDs touched:** None (v1.0 Must feature F-08).
- **Paid calls needed:** None (all tests mock AI providers).
