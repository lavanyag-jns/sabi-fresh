# Report: Chat Persistence Schema, Layer, and Route Integration — Piece 1 (F-08)

## Task and feature ID
- **Feature ID:** F-08 (PRD §3.2, §3.4 S4 & S6, §4.1 Privacy)
- **Request:** Add PostgreSQL chat persistence so user and assistant messages are saved to the database (Piece 1 of 2: schema, server persistence layer, and chat route integration).
- **Plan:** `docs/agent-reports/2026-12-12-f-08-chat-persistence-plan.md`

## Files changed
- `prisma/schema.prisma` — added `Conversation` (indexed on `userId, updatedAt`, `onDelete: Cascade`) and `ChatMessage` (indexed on `conversationId, createdAt`, `onDelete: Cascade`, storing `role`, `text`, `provider`, `tier`, `sourceChecked`). Pushed to local PostgreSQL (`prisma generate`, `prisma db push`).
- `src/lib/chat-schemas.ts` — added optional `conversationId` to `chatRequestSchema` and added `renameConversationSchema`.
- `src/lib/chat-history.ts` (new) — server-only PostgreSQL persistence and CRUD helpers (`deriveConversationTitle`, `createOrAppendUserTurn`, `saveAssistantTurn`, `createPersistedSanitizedStream`, `listConversations`, `getConversationWithMessages`, `renameConversation`, `deleteConversation`) with strict `userId` ownership scoping.
- `src/app/api/chat/auto/route.ts`, `src/app/api/chat/route.ts`, `src/app/api/chat/deepseek/route.ts` — persist user turns before streaming, persist sanitized assistant turns (with provider/tier metadata) on stream completion, and emit `X-Sabi-Conversation-Id`.
- `tests/unit/f-08-chat-history.test.ts` (new) — real PostgreSQL integration tests for auto-titling, multi-turn persistence with provider/tier metadata, reopen timing (< 2s), search, rename, delete cascade, and strict cross-user isolation.
- `tests/unit/f-02-chat-route.test.ts`, `tests/unit/f-02-deepseek.test.ts`, `tests/unit/f-02-router.test.ts` — added partial mock for `createOrAppendUserTurn` so offline route tests stay fast and isolated while still testing `createPersistedSanitizedStream`.

## Commands and outputs
`pnpm verify` — **exit 0**:
- `pnpm build`: compiled cleanly (`✓ Compiled successfully`)
- `pnpm typecheck`: `tsc6 --noEmit` passed (0 errors)
- `pnpm lint`: `eslint .` passed (0 errors, 0 warnings)
- `pnpm format:check`: `All matched files use Prettier code style!`
- `pnpm check:pins`: `All dependencies in package.json are pinned to exact versions.`
- `pnpm test`: `17 passed (17)`, `58 passed (58)` (including `tests/unit/f-08-chat-history.test.ts`)
- `pnpm test:e2e`: `29 passed` (1 skipped, 0 failed) across Mobile Chrome and Desktop Chrome
- `pnpm secrets:scan`: `Secret scan passed: 0 findings.`

## Done when checklist (Piece 1 scope)
- [x] **Pass** — Normalized `Conversation` and `ChatMessage` tables synced to PostgreSQL with cascade delete and composite indexes
- [x] **Pass** — All 3 chat routes (`/api/chat`, `/api/chat/auto`, `/api/chat/deepseek`) persist user and sanitized assistant turns server-side and return `X-Sabi-Conversation-Id`
- [x] **Pass** — Reopening a conversation with all messages completes in < 2 seconds and deleting removes it from history/search with full message cascade (`tests/unit/f-08-chat-history.test.ts`)
- [x] **Pass** — Strict user ownership enforced on append, read, rename, and delete (`tests/unit/f-08-chat-history.test.ts`)
- [x] **Pass** — Full `pnpm verify` exited 0 with 0 secret findings

## Permissions requested
- Database schema change in `prisma/schema.prisma` — approved by Lavanya before editing.

## Open questions hit
- None.

## Next piece (Piece 2)
- Build `/api/conversations` (`GET`) and `/api/conversations/[id]` (`GET`, `PATCH`, `DELETE`), build the `/dashboard/history` (S6) screen (list, search, open, rename, delete), wire the sidebar **History** link to `/dashboard/history`, and load `/dashboard?chat=<id>` in `DashboardChat` with `conversationId` tracking.
