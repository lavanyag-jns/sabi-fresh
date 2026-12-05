# Report: Server-Only Gemini AI Modules (F-02, F-03, F-05, F-06, F-12)

## Task and Feature ID
- **Feature & Rule IDs:** PRD §3.2 F-02, F-03, F-05, F-06, F-12; §3.3 R1–R19.
- **Goal:** Create the server-only Gemini AI modules in `src/lib/ai/` per the `answer-engine` skill with offline mocked unit tests and zero paid API calls.

## Plan
- See `docs/agent-reports/2026-12-05-f-02-gemini-ai-modules-plan.md`.

## Files Changed
- `src/lib/ai/types.ts` — shared server-only types (`SourceLabel`, `SourceRecord`, `LabelledSource`, `ClaimVerdict`, `VerifiedSource`, `StudyQuestion`, `StudySetResult`).
- `src/lib/ai/composing.ts` — `composeChatAnswer` (F-02, R18), `composeCitedAnswer` (F-03, F-06, R3, R4: numbered citation mapping, unmapped citation stripping, reliable-source counting).
- `src/lib/ai/verification.ts` — `checkSourceLink` (SSRF-safe http/https check blocking loopback/private/link-local IPs, max 3 redirects with re-check, 5s timeout, 200 KB cap), `verifyClaimSupport` (single model call with stripped `<source_data>` blocks, prompt-injection guard, strict 3-verdict coercion), and `verifySources`.
- `src/lib/ai/study-mode.ts` — `generateStudySet` (F-12: Zod-validated structured practice questions rejecting any missing `answerKey`).
- `tests/unit/f-02-ai-modules.test.ts` — offline tests covering every `answer-engine` checklist item.
- `docs/agent-reports/2026-12-05-f-02-gemini-ai-modules-plan.md` & `docs/agent-reports/2026-12-05-f-02-gemini-ai-modules.md`.

## Commands and Outputs

### `pnpm verify`
```text
$ pnpm build && pnpm typecheck && pnpm lint && pnpm format:check && pnpm check:pins && pnpm test && pnpm test:e2e && pnpm secrets:scan
✓ Compiled successfully in 20.8s
✓ Generating static pages using 3 workers (11/11) in 846ms
$ tsc6 --noEmit
$ eslint .
$ prettier --check .
All matched files use Prettier code style!
$ node scripts/check-pins.mjs
All dependencies in package.json are pinned to exact versions.
$ vitest run
 Test Files  11 passed (11)
      Tests  40 passed (40)
$ playwright test
  1 skipped
  29 passed (53.6s)
$ node scripts/secrets-scan.mjs
Secret scan passed: 0 findings.
```
Exit code: `0`.

## Done When Checklist
- Every file in `src/lib/ai/` starts with `// PRD` — **PASS** (`f-02-ai-modules.test.ts`)
- Link check refuses `127.0.0.1`, private IPs, and non-http protocols — **PASS** (`f-02-ai-modules.test.ts`)
- Unexpected claim verdicts coerced to `"cannot tell"` — **PASS** (`f-02-ai-modules.test.ts`)
- Dead/failed links flagged (`linkOk: false`, `verdict: "cannot tell"`) — **PASS** (`f-02-ai-modules.test.ts`)
- Unmapped citations removed and flagged; no-source and too-few-sources paths covered — **PASS** (`f-02-ai-modules.test.ts`)
- Study mode rejects missing `answerKey` — **PASS** (`f-02-ai-modules.test.ts`)
- `pnpm verify` exits `0` & `pnpm secrets:scan` exits `0` — **PASS**

## Deferred / Needs Input
- `src/lib/ai/labelling.ts` (F-04) and `src/lib/ai/retrieval.ts` (F-03) are deferred per `answer-engine` Step 4 because the approved source list file in `docs/context/` (PRD §4.3) does not exist yet.
