# Plan: Remove Gemini 3.1 Flash Lite Fallback Model (F-02)

- **Feature ID:** F-02 (PRD §3.2, §4.2)
- **Goal:** Remove `gemini-3.1-flash-lite` fallback logic and `GEMINI_FALLBACK_MODEL` so `gemini-3.5-flash-lite` is the sole Gemini model; keep DeepSeek (`deepseek-chat`) untouched.
- **Files to change (4 tracked + `.env.local`):**
  1. `src/lib/ai/gemini.ts` — remove `DEFAULT_GEMINI_FALLBACK_MODEL`, `fallbackModel`, `isFallbackEligibleError`, and fallback retry branches; keep `DEFAULT_GEMINI_MODEL = "gemini-3.5-flash-lite"`.
  2. `.env.example` — remove `GEMINI_FALLBACK_MODEL=`.
  3. `.env.local` (untracked) — remove `GEMINI_FALLBACK_MODEL=gemini-3.1-flash-lite` line without reading or printing any secret values.
  4. `tests/unit/f-02-ai-client.test.ts` — remove fallback model assertions and test case; verify `gemini-3.5-flash-lite` direct behavior.
  5. `tests/unit/f-02-gemini-prep.test.ts` — remove `fallbackModel` expectation from `getGeminiConfig()`.
- **Applicable "Done when" lines:** PRD §3.2 F-02, §4.1 (all unit/E2E/lint/typecheck/secret-scan checks pass).
- **EC / OQ IDs touched:** None (model selection already approved by Lavanya).
- **Paid calls needed:** None (all tests mock `@google/genai` and `openai`).
