# Plan: Semantic AI Classifier Routing with Gemini 3.1 Flash Lite (F-02)

- **Feature ID:** F-02 (PRD §3.2, §3.3 R18, §4.2)
- **Goal:** Use `gemini-3.1-flash-lite` (`GEMINI_CLASSIFIER_MODEL`) as the semantic traffic-controller classifier that routes `easy` questions to `gemini-3.5-flash-lite` and `complex` questions to `deepseek-chat`, with automatic fallback to the deterministic heuristic if the classifier fails or is unavailable.
- **Files to change (4 tracked + `.env.local`):**
  1. `.env.example` & `.env.local` (untracked) — add `GEMINI_CLASSIFIER_MODEL=` (`gemini-3.1-flash-lite` in `.env.local`).
  2. `src/lib/ai/gemini.ts` — add `DEFAULT_GEMINI_CLASSIFIER_MODEL = "gemini-3.1-flash-lite"` and `getGeminiClassifierModel()`.
  3. `src/lib/ai/router.ts` — add `classifyQuestionWithAi(messages)` calling `gemini-3.1-flash-lite` with `maxOutputTokens: 8` and strict `easy` / `complex` output parsing, plus `resolveRoutedProviderAsync(messages, availability)` with heuristic fallback.
  4. `src/app/api/chat/auto/route.ts` — use `await resolveRoutedProviderAsync(...)` and emit `X-Sabi-Classifier: ai | heuristic` alongside `X-Sabi-Provider` and `X-Sabi-Route-Tier`.
  5. `tests/unit/f-02-router.test.ts` — add mocked tests for `gemini-3.1-flash-lite` classification, heuristic fallback on error, and `POST /api/chat/auto` headers.
- **Applicable "Done when" lines:** PRD §3.2 F-02, §4.1 (`pnpm verify` exit 0, 0 secret findings, 0 paid test calls).
- **EC / OQ IDs touched:** None.
- **Paid calls needed:** None in tests (all unit & E2E tests mock `@google/genai` and `openai`).
