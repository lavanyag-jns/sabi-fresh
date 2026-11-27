---
name: launch-gates
description: Use when Lavanya types /launch-gates to check whether Sabi can open public sign-up. MANUAL: do not start it yourself, even when a task mentions these words. Keywords: launch-gates. Paths: docs/context/.
---
Load when: MANUAL. Only when `/launch-gates` is typed, or Lavanya asks whether Sabi is ready to open.
Skip when: any build task, any single feature report, running a test set (use `ai-evals`), or writing launch announcements.

# launch-gates

## Purpose
Collect the proof for each launch gate in one checklist file, and give a verdict. The gates are in the PRD §4.1 "Launch gates" list. This skill never opens sign-up (AGENTS.md Layer 4, item 6).

## Steps
1. Read the PRD §4.1 launch gate list and count the gates. Open or create `docs/context/launch-gates.md`.
2. The checklist has one row per gate: the PRD gate number, its first six words, the kind of evidence, the evidence path, status, date, and who supplied it. On the first run, propose the kind of evidence for each gate in everyday words and ask Lavanya to confirm it once. Later runs reuse it.
3. If the PRD gate count or a gate's first six words differ from the checklist, stop and tell Lavanya. Do not re-map the gates yourself.
4. Evidence made in this repo (eval results, feature reports): find it under `docs/agent-reports/`. Evidence from outside the repo: only Lavanya supplies it. Write the path she gives, or "waiting for Lavanya". Store the path only. Never copy a document's content into the checklist.
5. Status values: "pass", "fail", "missing", "decided otherwise" (needs Lavanya's dated note), "out of date". Mark "pass" only after you open the evidence and quote the line that shows the gate met.
6. "Out of date" means the evidence file's date is earlier than the date on the PRD's Version line. Never re-run a test set here. Tell Lavanya to type `/ai-evals`.
7. Put a verdict line at the top of the checklist: "OPEN" only if every row is "pass" or "decided otherwise", else "NOT OPEN" followed by the rows that are not passing.
8. Report to Lavanya in chat as one table: gate, status, evidence path. Use everyday words. Stop.

## Done checklist
- [ ] The checklist row count equals the PRD gate count. The report states both numbers.
- [ ] Each "pass" row has an evidence path, and `Get-Content <path>` prints the file.
- [ ] Each "pass" row quotes the line that shows the gate met.
- [ ] Each gate with evidence from outside the repo has a path from Lavanya or "waiting for Lavanya".
- [ ] The verdict line matches the rows (`Select-String` for "NOT OPEN" finds a row that is not passing).
- [ ] `Get-Content docs/context/launch-gates.md` prints the saved file.

## Example
A gate's evidence is the cost pilot results, with an average above the PRD table, and Lavanya's dated note under OQ-12 accepts it. Status: "decided otherwise", with both paths. Another gate has no document yet, so its row reads "waiting for Lavanya" and the verdict is "NOT OPEN".