# Plan: DeepSeek SDK Integration, `/api/chat/deepseek` Route & Dashboard Switcher (F-02)

- **Feature & Rule IDs:** PRD §3.2 F-02; §3.3 R1, R5, R6, R7, R8, R9, R11, R12, R16, R18.
- **Constraint:** Do not modify any existing Gemini integration files (`src/lib/ai/gemini.ts`, `src/app/api/chat/route.ts`, `src/lib/ai/composing.ts`).
- **Dependency:** `openai` (exact-pinned via `pnpm add -E openai`, approved by Lavanya).
- **Files to Create / Update:**
  - `src/lib/ai/deepseek.ts` — server-only DeepSeek client via `openai` SDK (`getDeepSeekConfig`, `createDeepSeekClient`, `generateDeepSeekReply`, `streamDeepSeekReply`).
  - `src/app/api/chat/deepseek/route.ts` — `POST /api/chat/deepseek` (CSRF `403`, session auth `401`, PostgreSQL rate limit `429`, Zod `400`, line-buffered sanitized streaming `200`, `503` on provider error).
  - `src/content/dashboard.ts` — provider toggle labels (`providerLabel`, `providerGemini`, `providerDeepSeek`).
  - `src/components/Dashboard/DashboardChat.tsx` & `DashboardShell.module.css` — clean B&W `Gemini` / `DeepSeek` switcher routing to `/api/chat` or `/api/chat/deepseek`.
  - `tests/unit/f-02-deepseek.test.ts` & `tests/e2e/dashboard.e2e.ts` — offline mocked unit + E2E tests (0 paid calls).
- **Paid calls needed:** None.
