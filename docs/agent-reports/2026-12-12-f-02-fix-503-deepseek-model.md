# Report: Fix 503 Chat Error — Live DeepSeek Model Name & Cross-Provider Fallback (F-02)

## Task and feature ID
- **Feature ID:** F-02 (PRD §3.2, §4.2)
- **Request:** Inspect and rectify the `503` error preventing Sabi from responding in chat.

## Root causes found
1. **Invalid DeepSeek model name:** Querying `https://api.deepseek.com/models` showed DeepSeek's live available models are `deepseek-v4-pro` and `deepseek-flash` (not `deepseek-chat`). Any request routed to DeepSeek failed with an invalid-model error and returned `503`.
2. **No cross-provider fallback in `/api/chat/auto`:** When the primary routed provider threw an error (quota/balance/outage), `POST /api/chat/auto` returned `503` immediately instead of falling back to the other configured provider.

## Files changed
- `src/lib/ai/deepseek.ts` — updated `DEFAULT_DEEPSEEK_MODEL` from `"deepseek-chat"` to `"deepseek-v4-pro"`
- `.env.local` (untracked, gitignored) — updated `DEEPSEEK_MODEL=deepseek-v4-pro`
- `src/app/api/chat/auto/route.ts` — added `openWithCrossProviderFallback` so if the primary provider fails before streaming starts, `/api/chat/auto` automatically retries on the other configured provider (`deepseek` <-> `gemini`) and sets `X-Sabi-Provider` accurately
- `tests/unit/f-02-router.test.ts` — added unit test verifying cross-provider fallback returns `200` instead of `503`

## Commands and outputs
`pnpm verify` — **exit 0**:
- `pnpm build`, `pnpm typecheck`, `pnpm lint`, `pnpm format:check`, `pnpm check:pins`: all passed
- `pnpm test`: `19 passed (19)`, `62 passed (62)`
- `pnpm test:e2e`: `29 passed` (1 skipped, 0 failed)
- `pnpm secrets:scan`: `Secret scan passed: 0 findings.`

## Done when checklist
- [x] **Pass** — DeepSeek default and `.env.local` use valid live model `deepseek-v4-pro`
- [x] **Pass** — `/api/chat/auto` falls back across providers instead of returning `503` when one provider fails
- [x] **Pass** — Full `pnpm verify` exited 0 with 0 secret findings

## Next piece
- Restart `pnpm dev` so Next.js loads `DEEPSEEK_MODEL=deepseek-v4-pro` from `.env.local`, then test chat on `/dashboard`.
