# Report: Semantic AI Classifier Routing with Gemini 3.1 Flash Lite (F-02)

## Task and feature ID
- **Feature ID:** F-02 (PRD §3.2, §3.3 R18, §4.2)
- **Request:** Use `gemini-3.1-flash-lite` as the AI traffic-controller classifier model that semantically classifies student questions into `easy` (routed to `gemini-3.5-flash-lite`) or `complex` (routed to `deepseek-chat`), wired from `.env.example` / `.env.local` through the router and `/api/chat/auto`.
- **Plan:** `docs/agent-reports/2026-12-07-f-02-ai-classifier-plan.md`

## Files changed
- `.env.example` & `.env.local` (untracked, gitignored) — added `GEMINI_CLASSIFIER_MODEL=` (`gemini-3.1-flash-lite` in `.env.local`)
- `src/lib/ai/gemini.ts` — added `DEFAULT_GEMINI_CLASSIFIER_MODEL = "gemini-3.1-flash-lite"` and `getGeminiClassifierModel()`
- `src/lib/ai/router.ts` — added `classifyQuestionWithAi(messages)` (calls `gemini-3.1-flash-lite` with `maxOutputTokens: 8`, `temperature: 0`, and a `4000ms` timeout) and `resolveRoutedProviderAsync(messages, availability)` with automatic fallback to the deterministic heuristic if the classifier errors, times out, or returns unparseable output
- `src/app/api/chat/auto/route.ts` — switched to `await resolveRoutedProviderAsync(...)` and added response header `X-Sabi-Classifier: ai | heuristic` alongside `X-Sabi-Provider` and `X-Sabi-Route-Tier`
- `tests/unit/f-02-router.test.ts` — added mocked unit tests verifying `gemini-3.1-flash-lite` semantic classification, heuristic fallback on classifier error, and `X-Sabi-Classifier` header on `POST /api/chat/auto`

## Commands and outputs
`pnpm verify` — **exit 0**:
- `pnpm build`: compiled cleanly (`✓ Compiled successfully`)
- `pnpm typecheck`: `tsc6 --noEmit` passed (0 errors)
- `pnpm lint`: `eslint .` passed (0 errors, 0 warnings)
- `pnpm format:check`: `All matched files use Prettier code style!`
- `pnpm check:pins`: `All dependencies in package.json are pinned to exact versions.`
- `pnpm test`: `16 passed (16)`, `56 passed (56)`
- `pnpm test:e2e`: `29 passed` (1 skipped, 0 failed) across Mobile Chrome and Desktop Chrome
- `pnpm secrets:scan`: `Secret scan passed: 0 findings.`

## Done when checklist
- [x] **Pass** — `GEMINI_CLASSIFIER_MODEL=gemini-3.1-flash-lite` configured in `.env.example`, `.env.local`, and `src/lib/ai/gemini.ts`
- [x] **Pass** — `POST /api/chat/auto` uses `gemini-3.1-flash-lite` to classify questions into `easy` (`gemini-3.5-flash-lite`) or `complex` (`deepseek-chat`) with a 4s timeout and heuristic fallback
- [x] **Pass** — Dashboard UI reflects the routed model & tier (`Gemini (Easy)` / `DeepSeek (Complex)`) automatically via response headers
- [x] **Pass** — Full `pnpm verify` exited 0 with 0 secret findings and 0 paid test calls

## Permissions requested
- None (Lavanya explicitly requested setting up `gemini-3.1-flash-lite` as the classifier from env through codebase).

## Open questions hit
- None.

## Next piece
- Restart `pnpm dev` so Next.js picks up `GEMINI_CLASSIFIER_MODEL=gemini-3.1-flash-lite` from `.env.local`, then test live questions on `/dashboard` in `Auto` mode.
