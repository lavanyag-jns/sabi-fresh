# Report: Streamed Structured Chat Output (No Asterisks, No Em Dashes, No Fluff) (F-02)

## Task and Feature ID
- **Feature & Rule IDs:** PRD §3.2 F-02; §3.3 R1, R5, R6, R7, R8, R9, R11, R12, R16, R18.
- **Goal:** Stream chat answers from Gemini with zero asterisks, zero em/en dashes, zero fluff, and structured titles, headings, standard paragraphs, emphasis, numbered lists, and bullet lists.

## Plan
- See `docs/agent-reports/2026-12-06-f-02-streamed-format-plan.md`.

## Files Changed
- `src/lib/ai/format.ts` — `sanitizeChatText()` strips all `*` and em/en dashes (`—`, `–`), converts `**bold**` → `__bold__` and `* item` → `- item`, and `formatPlainCopy()` strips formatting markers for clean 1-tap Copy.
- `src/lib/prompts/chat-base.ts` — updated Sabi's system instructions to enforce no fluff, no asterisks, no em/en dashes, and structured `#`/`##`/`###` headings, standard paragraphs, `__emphasis__`, numbered lists, and bullet lists.
- `src/app/api/chat/route.ts` — upgraded `POST /api/chat` to stream sanitized chunks live via `streamChatReply` (`text/plain; charset=utf-8`, `Cache-Control: no-store`, `X-Sabi-Source-Checked: false`).
- `src/components/Dashboard/FormattedMessage.tsx`, `DashboardChat.tsx`, `DashboardShell.module.css` — live streaming reader + pure black-and-white semantic renderer (`<h2>`/`<h3>`/`<h4>`, `<p>`, `<strong>`, `<ol>`, `<ul>`) and clean plain-text Copy.
- `tests/unit/f-02-format.test.ts`, `tests/unit/f-02-chat-route.test.ts`, `tests/e2e/dashboard.e2e.ts` — offline unit + Playwright/axe-core E2E tests (0 paid calls).
- `docs/agent-reports/2026-12-06-f-02-streamed-format-plan.md` & `docs/agent-reports/2026-12-06-f-02-streamed-format.md`.

## Commands and Outputs

### `pnpm verify`
```text
$ pnpm build && pnpm typecheck && pnpm lint && pnpm format:check && pnpm check:pins && pnpm test && pnpm test:e2e && pnpm secrets:scan
✓ Compiled successfully in 31.0s
✓ Generating static pages using 3 workers (12/12) in 1165ms
$ tsc6 --noEmit
$ eslint .
$ prettier --check .
All matched files use Prettier code style!
$ node scripts/check-pins.mjs
All dependencies in package.json are pinned to exact versions.
$ vitest run
 Test Files  14 passed (14)
      Tests  49 passed (49)
$ playwright test
  1 skipped
  29 passed (1.5m)
$ node scripts/secrets-scan.mjs
Secret scan passed: 0 findings.
```
Exit code: `0`.

## Done When Checklist
- Streamed output contains 0 asterisks (`*`) and 0 em/en dashes (`—`, `–`) — **PASS** (`f-02-format.test.ts`, `f-02-chat-route.test.ts`, `dashboard.e2e.ts`)
- No-fluff structured prompt + semantic rendering of titles, headings, standard paragraphs, emphasis (`<strong>`), numbered lists (`<ol>`), and bullet lists (`<ul>`) — **PASS** (`dashboard.e2e.ts`)
- Zero axe-core violations on Mobile and Desktop Chrome — **PASS** (`dashboard.e2e.ts`)
- `pnpm verify` exits `0` & `pnpm secrets:scan` exits `0` — **PASS**
