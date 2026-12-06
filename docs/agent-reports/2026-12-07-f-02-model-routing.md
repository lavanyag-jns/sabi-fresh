# Report: Complexity-Based AI Model Routing (F-02)

## Task and feature ID
- **Feature ID:** F-02 (PRD §3.2, §3.3 R18, §4.2)
- **Request:** Implement automatic routing between the integrated AI models so complex questions go to DeepSeek (stronger model) and easy questions go to Gemini (weaker/faster model), and reflect it on the UI.
- **Plan:** `docs/agent-reports/2026-12-07-f-02-model-routing-plan.md`

## Files changed
- `src/lib/ai/router.ts` (new) — deterministic zero-cost complexity classifier (`scoreQuestionComplexity`, `classifyQuestion`, `resolveRoutedProvider`): routes `easy` questions to `gemini` (`gemini-3.5-flash-lite`) and `complex` questions to `deepseek` (`deepseek-chat`), with automatic availability fallback if one key is missing.
- `src/app/api/chat/auto/route.ts` (new) — `POST /api/chat/auto` route with CSRF check, session auth, PostgreSQL rate limiting, Zod validation, complexity-based streaming, and response headers `X-Sabi-Provider` (`gemini` | `deepseek`) and `X-Sabi-Route-Tier` (`easy` | `complex`).
- `src/content/dashboard.ts` — added grade <= 8 strings (`providerAuto`, `routedGeminiEasy`, `routedDeepSeekComplex`, `autoRouteHint`).
- `src/components/Dashboard/chatStream.ts` (new) — client streaming helper supporting `auto` / `gemini` / `deepseek` modes and reading `X-Sabi-Provider` and `X-Sabi-Route-Tier` headers.
- `src/components/Dashboard/DashboardChat.tsx` — defaults to `Auto` mode (`Auto` | `Gemini` | `DeepSeek` switcher), displays routing explanation under the composer, and renders a `Gemini (Easy)` or `DeepSeek (Complex)` badge on every assistant reply.
- `tests/unit/f-02-router.test.ts` (new) — offline mocked tests for complexity classification and `POST /api/chat/auto`.
- `tests/e2e/dashboard.e2e.ts` — E2E verification of `Auto` mode default, routing hint, and routed `Gemini (Easy)` / `DeepSeek (Complex)` badges with 0 axe violations.

## Commands and outputs
`pnpm verify` — **exit 0**:
- `pnpm build`: compiled cleanly (`✓ Compiled successfully`), `/api/chat`, `/api/chat/auto`, and `/api/chat/deepseek` built
- `pnpm typecheck`: `tsc6 --noEmit` passed (0 errors)
- `pnpm lint`: `eslint .` passed (0 errors, 0 warnings)
- `pnpm format:check`: `All matched files use Prettier code style!`
- `pnpm check:pins`: `All dependencies in package.json are pinned to exact versions.`
- `pnpm test`: `16 passed (16)`, `55 passed (55)`
- `pnpm test:e2e`: `29 passed` (1 skipped, 0 failed) across Mobile Chrome and Desktop Chrome
- `pnpm secrets:scan`: `Secret scan passed: 0 findings.`

## Done when checklist
- [x] **Pass** — Complex questions route to DeepSeek (`deepseek-chat`) and easy questions route to Gemini (`gemini-3.5-flash-lite`) via `src/lib/ai/router.ts` and `POST /api/chat/auto`
- [x] **Pass** — UI defaults to `Auto` mode (`Auto` | `Gemini` | `DeepSeek`), shows the routing hint, and displays `Gemini (Easy)` / `DeepSeek (Complex)` badges on replies
- [x] **Pass** — All user-facing copy passes `copy-grade.test.ts` (reading grade <= 8) and axe accessibility check (0 violations)
- [x] **Pass** — Full `pnpm verify` exited 0 with 0 secret findings

## Permissions requested
- None.

## Open questions hit
- None.

## Next piece
- Test live routing on `/dashboard` in `Auto` mode with an easy question (e.g. "What is osmosis?") and a complex question (e.g. "Derive the differential equation for damped harmonic motion.").
