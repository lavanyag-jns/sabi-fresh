---
name: ai-evals
description: Use when Lavanya types /ai-evals to run a test set or the cost pilot. MANUAL: it spends money, so only her typed command starts it. Keywords: ai-evals. Paths: tests/ai-sets/, docs/agent-reports/evals/.
---
Load when: MANUAL. Only when `/ai-evals` is typed and an approved plan names the run.
Skip when: any build task, unit tests with a fake model, editing a set file, or when no approved plan lists the run.

# ai-evals

## Purpose
How to run a test set or the cost pilot against the real AI, collect scores and record cost. Set names, sizes, pass marks and cost targets are in the PRD §4.1 and §3.3. Nothing from those sections is restated here.

## Steps
1. Approval: open the approved plan. It must name the set or the cost pilot, the number of items and a cost ceiling in Naira. If any is missing, write "not run, needs approval" in the report and stop.
2. Set check: read the set list from the PRD §4.1 Test sets table. Confirm the set's file is in `tests/ai-sets/` and its item count equals the table. Record its hash with `Get-FileHash`. If the hash differs from the last results file for that set, stop and tell Lavanya.
3. Cost pilot: take the item counts from the PRD §4.1 cost pilot paragraph. If the sets hold fewer items than that, stop and ask Lavanya.
4. Data check: search the set file with `Select-String` for runs of 10 or more digits and for "@". Any hit means stop and tell Lavanya. Test sets hold invented text only.
5. Exchange rate: ask Lavanya for the rate and where it comes from. Write the rate, its source and its date at the top of the results file. Never use the example rate in the PRD.
6. Freeze: change no code and no prompts until the run ends.
7. Run `pnpm test:ai <set> --ceiling <naira>`. If the command or the ceiling option does not exist, stop. Creating it is a separate piece with its own plan.
8. Save results to `docs/agent-reports/evals/<date>-<set>.jsonl`. One line per item: item ID, answer, sources, model tier, tokens in and out, seconds, cost in Naira. Never save request headers, keys or settings.
9. Scan the results file as in step 4. Report any hit. Do not commit raw `.jsonl` files; commit only the summary and the review sheet.
10. Machine-scored items (counts, link opens, citation numbers): list each result.
11. Human-scored items: write `docs/agent-reports/evals/<date>-<set>-review.md`. The top line says: "Mark each row pass or fail using the rule ID in the PRD. If you mark fail, write one sentence why." Then one row per item, with blank columns for reviewer 1 and reviewer 2. Never fill them yourself.
12. Summary table: set, items, passes, pass mark from the PRD line, verdict ("pass", "fail" or "waiting for reviewers"), total cost, cost per item. For the cost pilot, add the average cost per research answer and per chat answer beside the PRD §4.1 cost check table.
13. Stop. List every failure for a separate plan. Fix nothing in this run.

## Done checklist
- [ ] The report names the approved plan's file path.
- [ ] `Select-String -Pattern 'sha256' <results file>` finds the set hash line.
- [ ] `Get-Content` prints both the results file and the review sheet.
- [ ] The data check and the results scan each report 0 hits.
- [ ] Every verdict in the summary table is "pass", "fail" or "waiting for reviewers".
- [ ] The last line of the results file shows a total cost at or below the plan's ceiling.

## Example
Lavanya approves one set of 40 items with a cost ceiling. Steps 1 to 9 run. Counts and link results are scored. The verdict reads "waiting for reviewers" until her two reviewers fill in the sheet.