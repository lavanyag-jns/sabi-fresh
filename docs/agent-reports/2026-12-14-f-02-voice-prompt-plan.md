# Plan: Voice Prompt Recording & Server-Side Gemini Transcription (F-02)

- **Feature ID:** F-02 (PRD §3.2, §4.1 Accessibility & Privacy)
- **Goal:** Allow students to record a voice prompt (up to 60s, low-bitrate speech audio) via a microphone icon inside the dashboard input field, transcribe it server-side with Gemini using base64 `inlineData`, reject empty recordings, and place the transcript into the input field for review before sending to Auto/Gemini/DeepSeek.
- **Files to change:**
  1. `next.config.ts` — update `Permissions-Policy` from `microphone=()` to `microphone=(self)` so `getUserMedia({ audio: true })` works on our own origin.
  2. `src/lib/voice/transcribe.ts` (new) — server-only audio validation (MIME allowlist, 60s max duration, 1.5 MB max size, empty recording rejection) and Gemini base64 transcription (`transcribeAudioWithGemini`).
  3. `src/app/api/voice/transcribe/route.ts` (new) — `POST /api/voice/transcribe` enforcing CSRF, session auth, PostgreSQL rate limit, server-side audio checks, and Gemini transcription.
  4. `src/content/dashboard.ts` — add grade <= 8 voice UI labels and error messages.
  5. `src/components/Dashboard/VoiceMicButton.tsx` (new) + `src/components/Dashboard/DashboardChat.tsx` + `src/components/Dashboard/DashboardShell.module.css` — inline microphone icon inside the input field using `getUserMedia` + `MediaRecorder` (`24kbps` Opus/MP4, 60s cap), sending audio to `/api/voice/transcribe`, and inserting the returned transcript into the input field.
  6. `tests/unit/f-02-voice-transcribe.test.ts` (new) — offline mocked tests for empty recording rejection, >60s & >1.5MB rejection, invalid MIME rejection, CSRF/auth/rate-limit, and Gemini base64 transcription.
- **Schema / env / package changes:** None (reuses server-only `GEMINI_API_KEY` and `@google/genai`).
- **Paid calls needed:** None in tests (Gemini is mocked).
