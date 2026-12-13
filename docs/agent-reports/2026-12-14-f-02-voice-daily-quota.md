# Report: Plan-Based Daily Voice Transcription Quotas (F-02, F-11)

## Task and feature ID
- **Feature ID:** F-02, F-11 (PRD §3.2)
- **Request:** Limit voice transcription to 2 per 24 hours for unsubscribed/free users and 30 per 24 hours for paid users.

## Files changed
- `src/lib/voice/transcribe.ts` — exported `FREE_DAILY_VOICE_LIMIT = 2`, `PAID_DAILY_VOICE_LIMIT = 30`, `VOICE_WINDOW_MS = 24 * 60 * 60 * 1000`, and `getDailyVoiceLimitForPlan(planId)`.
- `src/app/api/voice/transcribe/route.ts` — replaced the generic 15-minute rate limit with `enforceDailyVoiceQuota(userId)` backed by `getSubscriptionState(userId)` and PostgreSQL `checkRateLimit("voice:daily:user:" + userId, dailyLimit, VOICE_WINDOW_MS)`. Checked *after* empty-recording validation so accidental blank taps never burn a user's daily quota; returns `429` with `Retry-After` and `quota` when exhausted, and `200` with `{ text, quota }` on success.
- `tests/unit/f-02-voice-transcribe.test.ts` — added assertions for free (`2/day` + `429` when exhausted) and paid (`30/day` for `weekly`/`monthly`) daily voice limits.

## Commands and outputs
`pnpm verify` — **exit 0**:
- `pnpm build`, `pnpm typecheck`, `pnpm lint`, `pnpm format:check`, `pnpm check:pins`: all passed
- `pnpm test`: `24 passed (24)`, `71 passed (71)`
- `pnpm test:e2e`: `29 passed` (1 skipped, 0 failed)
- `pnpm secrets:scan`: `Secret scan passed: 0 findings.`
