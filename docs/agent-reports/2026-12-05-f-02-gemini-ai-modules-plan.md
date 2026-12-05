# Plan: Server-Only Gemini AI Modules (F-02, F-03, F-05, F-06, F-12)

- **Feature & Rule IDs:** PRD §3.2 F-02, F-03, F-05, F-06, F-12; §3.3 R1–R19.
- **Files to Create (all server-only, each starting with `// PRD ...`, zero paid calls):**
  - `src/lib/ai/types.ts` — shared types for sources, labels, claim verdicts, composed answers, and study sets.
  - `src/lib/ai/composing.ts` — `composeChatAnswer` (F-02, R18) and `composeCitedAnswer` (F-03, F-06, R3, R4: numbered citation validation, unmapped citation removal, reliable-source counting).
  - `src/lib/ai/verification.ts` — `checkSourceLink` (SSRF-safe http/https-only check refusing `127.0.0.1`/loopback/private/link-local IPs, max 3 redirects with re-check, timeout + size cap), `verifyClaimSupport` (single model call with marked stripped blocks, prompt-injection guard, strict 3-verdict coercion), and `verifySources`.
  - `src/lib/ai/study-mode.ts` — `generateStudySet` (F-12: structured JSON study questions with Zod validation rejecting any missing `answerKey`).
  - `tests/unit/f-02-ai-modules.test.ts` — offline unit tests with fake records and fake model covering every `answer-engine` checklist item.
- **Deferred (per `answer-engine` Step 4):** `labelling.ts` requires the approved source list in `docs/context/` (PRD §4.3); will note clearly if missing and ask Lavanya before adding `labelling.ts` / `retrieval.ts`.
- **Paid calls needed:** None.
