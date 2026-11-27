---
name: cross-cutting-tests
description: Use when adding or changing a screen, a user-facing string, a log or analytics event, or payment code. Keywords: screen text, accessibility, axe, screen widths, data budget, page weight, answer size, privacy, personal data in logs, card number. Paths: src/app/, src/components/, src/content/, tests/e2e/, tests/unit/, tests/budgets.ts.
---
Load when: you add or change a route, a component, a string in `src/content/`, a logger or analytics call, or payment code.
Skip when: the change is AI or source logic with no screen, text, log, analytics or payment code; or the change is documents only.

# cross-cutting-tests

## Purpose
How to write the checks that apply to every screen and string, so each one is tested the day it is built. The test file names are in AGENTS.md Layer 3. The numbers are in the PRD §4.1 rows named below. Copy no number into this skill, a test name or a comment.

## Steps
1. Limits: `tests/budgets.ts` holds each number from PRD §4.1 rows Accessibility, Responsiveness and Data budget, each with the comment `// PRD §4.1 <row name>`. Add a test, `budgets-match-prd`, that reads `docs/PRD.md` and fails if a number in `tests/budgets.ts` is missing from its row.
2. Copy grade test: score each string in `src/content/` that has 8 or more words, using Flesch-Kincaid: 0.39 × (words ÷ sentences) + 11.8 × (syllables ÷ words) − 15.59. Shorter strings, such as button labels, are exempt (confirm with Lavanya). Count syllables with a small vowel-group counter in `tests/helpers/`, with no new package. Fail with each string and its score.
3. No-text-in-code test: parse the `.tsx` files in `src/app/` and `src/components/` with the TypeScript compiler (see AGENTS.md BD-2). Fail on any JSX text or text attribute (title, alt, aria-label, placeholder) that contains letters. Print file and line.
4. Screen accessibility test: keep one list in `tests/e2e/screens.ts`, one entry per screen in PRD §3.4 (S-ID and route). Run the axe checker on each entry at every width in `tests/budgets.ts`. Fail on any violation and print the rule name and the element.
5. Data budget test (Chromium only): open each route in a new browser context with an empty cache. Add up the transferred bytes of every response, using the Chromium protocol event `Network.loadingFinished` and its `encodedDataLength`. Do the same for one chat answer and one research answer produced by a fake model. Compare each with `tests/budgets.ts`. Fail if audio or video starts by itself.
6. Privacy test: send all logging through `src/lib/logger.ts` and all analytics through `src/lib/analytics.ts`. Create them in the piece if missing, and say so in the plan. Send a message with invented values: `canary message 7f3a`, `+234 000 000 0000`, `canary@example.invalid`. Capture every logger call and analytics event. Fail if any value appears.
7. Payment storage test: only when OQ-08 is decided and AGENTS.md Tech stack names the database. Use the provider's test mode and its published test card only, never a real card. Read every saved field. Fail on any run of 13 to 19 digits that passes the Luhn check. Otherwise write "blocked by OQ-08 or the database" in the report.
8. A needed package is not installed: stop and ask (AGENTS.md Layer 4, item 2).
9. Run the unit and browser test commands from the AGENTS.md Commands table. Paste both results in the report.

## Done checklist
- [ ] `pnpm test` exits 0, and the output lists the copy grade, no-text-in-code, `budgets-match-prd` and privacy tests.
- [ ] `pnpm test:e2e` exits 0, and the output lists one accessibility and one data budget result per entry in `tests/e2e/screens.ts`.
- [ ] Every new screen's S-ID appears in `tests/e2e/screens.ts` (`Select-String` finds it).
- [ ] The privacy test output names each new logger call or analytics event it captured.
- [ ] The payment test exits 0, or the report has the "blocked" line.
- [ ] Both command outputs are pasted in the report.

## Example
You add the "Limit reached" screen (S12). Its sentences go in `src/content/`, and S12 and its route go in `tests/e2e/screens.ts`. The copy test flags one 14-word string, so you rewrite it as two sentences and run again. The "Cancel" button label is under 8 words and is exempt.