# Report: DeepSeek SDK, Chat Route, and Dashboard Switcher (F-02)

## Task and feature ID
- **Feature ID:** F-02 (PRD §3.2, §3.3 R18, §4.2)
- **Request:** Install the SDK for DeepSeek API integration, create a dedicated DeepSeek chat route, and allow DeepSeek to stream chat responses from the dashboard without modifying any Gemini integration code.
- **Plan:** `docs/agent-reports/2026-12-06-f-02-deepseek-integration-plan.md`

## Files changed
- `package.json`, `pnpm-lock.yaml` — installed exact-pinned `openai@7.71.0`
- `src/lib/ai/deepseek.ts` — new server-only DeepSeek client using the `openai` SDK pointed at `DEEPSEEK_BASE_URL` (`https://api.deepseek.com`) and `DEEPSEEK_MODEL` (`deepseek-chat`), with `generateDeepSeekReply` and `streamDeepSeekReply`
- `src/app/api/chat/deepseek/route.ts` — new `POST /api/chat/deepseek` streaming route with CSRF check, session auth, PostgreSQL rate limit, Zod input validation, shared friendly-professor system prompt, line-buffered format sanitization, and `503` on provider error
- `src/content/dashboard.ts` — added user-facing switcher copy (`providerGroupAria`, `providerGemini`, `providerDeepSeek`)
- `src/components/Dashboard/DashboardChat.tsx`, `src/components/Dashboard/DashboardShell.module.css` — added pure B&W `Gemini` / `DeepSeek` provider switcher routing to `/api/chat` (default, unchanged) or `/api/chat/deepseek`
- `tests/unit/f-02-deepseek.test.ts` — offline mocked unit tests for `deepseek.ts` and `POST /api/chat/deepseek`
- `tests/e2e/dashboard.e2e.ts` — added E2E coverage for switching to `DeepSeek` and receiving a stubbed `/api/chat/deepseek` reply
- **Gemini untouched:** `src/lib/ai/gemini.ts`, `src/app/api/chat/route.ts`, and `src/lib/ai/composing.ts` had 0 changes.

## Commands and outputs
`pnpm verify` — **exit 0**:
- `pnpm build`: compiled cleanly (`✓ Compiled successfully`), routes `/api/chat` and `/api/chat/deepseek` both generated as dynamic server routes
- `pnpm typecheck`: `tsc6 --noEmit` passed (0 errors)
- `pnpm lint`: `eslint .` passed (0 errors, 0 warnings)
- `pnpm format:check`: `All matched files use Prettier code style!`
- `pnpm check:pins`: `All dependencies in package.json are pinned to exact versions.`
- `pnpm test`: `15 passed (15)`, `54 passed (54)` including `tests/unit/f-02-deepseek.test.ts` (3 tests)
- `pnpm test:e2e`: `29 passed` (1 skipped, 0 failed) across Mobile Chrome and Desktop Chrome
- `pnpm secrets:scan`: `Secret scan passed: 0 findings.`

## Done when checklist
- [x] **Pass** — Official `openai` SDK exact-pinned (`openai@7.71.0`) in `package.json` (`pnpm check:pins` passed)
- [x] **Pass** — Server-only DeepSeek client at `src/lib/ai/deepseek.ts` reads `DEEPSEEK_API_KEY`, `DEEPSEEK_BASE_URL`, `DEEPSEEK_MODEL` (`tests/unit/f-02-deepseek.test.ts`)
- [x] **Pass** — Dedicated `POST /api/chat/deepseek` route streams sanitized responses with CSRF, session auth, rate limiting, and Zod validation (`tests/unit/f-02-deepseek.test.ts`)
- [x] **Pass** — Dashboard UI lets students switch between `Gemini` and `DeepSeek` and receive DeepSeek responses (`tests/e2e/dashboard.e2e.ts` + axe 0 violations)
- [x] **Pass** — Existing Gemini integration (`src/lib/ai/gemini.ts`, `src/app/api/chat/route.ts`, `src/lib/ai/composing.ts`) completely untouched
- [x] **Pass** — Zero paid AI calls made during verification; `pnpm secrets:scan` passed with 0 findings

## Permissions requested
- None (Lavanya explicitly requested installing the DeepSeek SDK, creating the route, and wiring the UI).

## Open questions hit
- None.

## Next piece
- Paste `DEEPSEEK_API_KEY` into `.env.local`, restart `pnpm dev`, and test live DeepSeek streaming alongside Gemini on `/dashboard`.
