# Report: Install `@google/genai` SDK & Prep Codebase for Gemini Integration (F-02)

## Task and Feature ID
- **Feature & Rule IDs:** PRD §3.2 F-02; §3.3 R1, R5, R6, R7, R8, R9, R11, R12, R16, R18.
- **Goal:** Install the latest official `@google/genai` SDK (exact-pinned) and scaffold the server-only Gemini client wrapper, base Sabi chat prompt, and offline mocked unit tests.

## Plan
- See `docs/agent-reports/2026-12-05-f-02-gemini-prep-plan.md`.

## Files Changed
- `package.json` & `pnpm-lock.yaml` — installed exact-pinned `@google/genai@3.7.0` and approved `protobufjs` in `pnpm.onlyBuiltDependencies`.
- `src/lib/ai/gemini.ts` — server-only Gemini wrapper (`getGeminiConfig`, `createGeminiClient`, `generateChatReply`, `streamChatReply`) with 25s timeout, `gemini-2.5-flash` default, safe error values (`unconfigured` / `provider_error`), and `// PRD F-02` header.
- `src/lib/prompts/chat-base.ts` — base Sabi chat system prompt implementing PRD §3.3 rules (`R1, R5, R6, R7, R8, R9, R11, R12, R16, R18`).
- `tests/unit/f-02-gemini-prep.test.ts` — offline mocked-SDK unit tests covering config loading, unconfigured fallback, generate/stream replies, provider error handling, and verifying every rule ID in `chat-base.ts` exists in `docs/PRD.md` §3.3.
- `docs/agent-reports/2026-12-05-f-02-gemini-prep-plan.md` & `docs/agent-reports/2026-12-05-f-02-gemini-prep.md`.

## Commands and Outputs

### `pnpm verify`
```text
$ pnpm build && pnpm typecheck && pnpm lint && pnpm format:check && pnpm check:pins && pnpm test && pnpm test:e2e && pnpm secrets:scan
✓ Compiled successfully in 16.2s
✓ Generating static pages using 3 workers (11/11) in 4.5s
$ tsc6 --noEmit
$ eslint .
$ prettier --check .
All matched files use Prettier code style!
$ node scripts/check-pins.mjs
All dependencies in package.json are pinned to exact versions.
$ vitest run
 Test Files  10 passed (10)
      Tests  35 passed (35)
$ playwright test
  1 skipped
  29 passed (1.7m)
$ node scripts/secrets-scan.mjs
Secret scan passed: 0 findings.
```
Exit code: `0`.

## Done When Checklist
- `@google/genai@3.7.0` installed and exact-pinned (`check:pins` passed) — **PASS**
- `src/lib/ai/gemini.ts` and `src/lib/prompts/chat-base.ts` start with `// PRD` headers and run server-only — **PASS**
- Every rule ID in `chat-base.ts` exists in `docs/PRD.md` §3.3 — **PASS** (`f-02-gemini-prep.test.ts`)
- Zero paid AI calls made during setup/testing — **PASS**
- `pnpm verify` exits `0` & `pnpm secrets:scan` exits `0` — **PASS**

## Next Piece
- Wait for Lavanya's go-ahead to build F-02 streaming chat endpoint (`/api/chat`) and connect it to the Dashboard composer.
