# Plan: Complexity-Based AI Model Routing (F-02)

- **Feature ID:** F-02 (PRD §3.2, §3.3 R18, §4.2)
- **Goal:** Route complex questions to DeepSeek (`deepseek-chat`) and easy questions to Gemini (`gemini-3.5-flash-lite`), and reflect both the active routing mode and the answering model/tier on the dashboard UI.
- **Files to change:**
  1. `src/lib/ai/router.ts` (new) — deterministic zero-cost question complexity classifier (`easy` -> `gemini`, `complex` -> `deepseek`) with availability fallback.
  2. `src/app/api/chat/auto/route.ts` (new) — `POST /api/chat/auto` streaming route using `routeChatProvider`, returning `X-Sabi-Provider` and `X-Sabi-Route-Tier` headers.
  3. `src/content/dashboard.ts` — add grade <= 8 strings for `Auto` mode, routing hint, and per-message model badges.
  4. `src/components/Dashboard/DashboardChat.tsx` — default to `Auto` mode (`Auto` / `Gemini` / `DeepSeek`), read response routing headers, and show the answering model badge on each reply.
  5. `tests/unit/f-02-router.test.ts` (new) — offline mocked tests for complexity classification and `POST /api/chat/auto`.
  6. `tests/e2e/dashboard.e2e.ts` — verify `Auto` default routing UI and routed model badges for easy (Gemini) and complex (DeepSeek) replies.
- **Applicable "Done when" lines:** PRD §3.2 F-02, §4.1 (copy grade <= 8, axe 0 violations, `pnpm verify` exit 0).
- **EC / OQ IDs touched:** None.
- **Paid calls needed:** None (all unit and E2E tests mock providers).
