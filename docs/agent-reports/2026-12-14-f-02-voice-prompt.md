# Report: Voice Prompt Recording & Server-Side Gemini Transcription (F-02)

## Task and feature ID
- **Feature ID:** F-02 (PRD §3.2, §4.1 Accessibility & Privacy)
- **Request:** Add a microphone icon inside the dashboard input field using `getUserMedia` with a 60s limit and reduced speech file size, run all checks and Gemini base64 transcription on the server (no API key in browser), reject empty recordings, and insert the transcribed text into the input field for review before sending to Gemini or DeepSeek.
- **Plan:** `docs/agent-reports/2026-12-14-f-02-voice-prompt-plan.md`

## Files changed
- `next.config.ts` — updated `Permissions-Policy` to `camera=(), microphone=(self), geolocation=()` so `getUserMedia` works on our own origin.
- `src/lib/voice/transcribe.ts` (new) — server-only validation (`MIN_VOICE_BYTES = 100`, `MAX_VOICE_BYTES = 1.5 MB`, `MAX_VOICE_SECONDS = 60`, audio MIME allowlist) and `transcribeAudioWithGemini` sending base64 `inlineData` to Gemini via `createGeminiClient()`, rejecting `EMPTY_AUDIO` / silent clips.
- `src/app/api/voice/transcribe/route.ts` (new) — `POST /api/voice/transcribe` enforcing CSRF (`403`), session auth (`401`), PostgreSQL rate limit (`429`), server-side validation (`400`), and Gemini base64 transcription (`200` `{ text }`).
- `src/content/dashboard.ts` — added grade <= 8 voice button ARIA labels and error copy.
- `src/components/Dashboard/voiceRecorder.ts` (new) — browser `getUserMedia` (`channelCount: 1`, echo cancellation, noise suppression) + `MediaRecorder` at `24 kbps` Opus/MP4, 60s auto-stop countdown, client empty-recording guard, and `/api/voice/transcribe` upload.
- `src/components/Dashboard/VoiceMicButton.tsx` (new), `src/components/Dashboard/DashboardChat.tsx`, `src/components/Dashboard/DashboardShell.module.css` — pure B&W microphone icon positioned inside the dashboard input wrapper (`.composerInputWrap`), showing live elapsed seconds while recording and inserting transcribed text directly into the input field for review before clicking **Send**.
- `tests/unit/f-02-voice-transcribe.test.ts` (new) — verifies empty/silent recording rejection, >60s & >1.5MB rejection, unsupported MIME rejection, CSRF/auth guards, and base64 `inlineData` passed to Gemini on the server.

## Commands and outputs
`pnpm verify` — **exit 0**:
- `pnpm build`: compiled cleanly (`✓ Compiled successfully`), `/api/voice/transcribe` generated as a dynamic server route
- `pnpm typecheck`: `tsc6 --noEmit` passed (0 errors)
- `pnpm lint`: `eslint .` passed (0 errors, 0 warnings)
- `pnpm format:check`: `All matched files use Prettier code style!`
- `pnpm check:pins`: `All dependencies in package.json are pinned to exact versions.`
- `pnpm test`: `24 passed (24)`, `71 passed (71)` (including `f-02-voice-transcribe.test.ts`)
- `pnpm test:e2e`: `29 passed` (1 skipped, 0 failed) across Mobile Chrome and Desktop Chrome, 0 axe violations on `/dashboard`
- `pnpm secrets:scan`: `Secret scan passed: 0 findings.`

## Done when checklist
- [x] **Pass** — Microphone icon sits inside the dashboard input field and requests permission via `getUserMedia`
- [x] **Pass** — Recording is capped at 60s and recorded at low speech bitrate (`24 kbps` Opus/MP4)
- [x] **Pass** — All validation and Gemini base64 transcription run strictly on the server (`/api/voice/transcribe`, zero API keys in browser)
- [x] **Pass** — Empty and silent recordings are rejected on both client and server (`tests/unit/f-02-voice-transcribe.test.ts`)
- [x] **Pass** — Transcribed text populates the input field inline before sending to Auto / Gemini / DeepSeek
- [x] **Pass** — Full `pnpm verify` exited 0 with 0 axe violations and 0 secret findings
