---
name: doc-sync
description: Use when Lavanya types /doc-sync to check that docs/PRD.md and AGENTS.md still agree. MANUAL: only her typed command starts it, not a task that mentions these words. Keywords: doc-sync. Paths: docs/PRD.md, AGENTS.md.
---
Load when: MANUAL. Only when `/doc-sync` is typed.
Skip when: any build task, any code change, or when neither file changed.

# doc-sync

## Purpose
Check that the PRD and AGENTS.md still agree, and report every difference. The split of what each file owns is in AGENTS.md Layer 1. Use it for every finding. This skill reads only, and edits a file only after Lavanya says yes.

## Steps
1. Owner line: confirm AGENTS.md Layer 1 states which file owns what. If it does not, stop and tell Lavanya.
2. Version: run the version check in AGENTS.md Layer 1. If the PRD version changed, search AGENTS.md for the old version and list each place.
3. Pointers: list every section number, F-, R-, OQ- and EC- ID, and table-row name that AGENTS.md points to. Search `docs/PRD.md` for each with `Select-String`. Report each miss with the AGENTS.md section and a quote.
4. IDs: count each ID family in the PRD (F, R, G, K, A, EC, OQ, S, T) with `Select-String`. Compare with the last sync report if one exists. Report any ID lost, renumbered or added.
5. Done when: run `(Select-String -Pattern '\*\*Done when' -Path docs/PRD.md).Count`. Report the number and the change since the last report.
6. Restated text: for each AGENTS.md line that points to the PRD, open the PRD section. Report the line if it repeats the PRD's sentence or number. Give both quotes.
7. Size: run `(Get-Content AGENTS.md).Count`. Compare it with the limit in AGENTS.md Self-update.
8. Open items: search the PRD for "(confirm)" and "(proposed)". Report each one that has no matching question in §5.3. List each BD- item in AGENTS.md with the line that cites it. Report any BD- item that no line cites.
9. Owners: name the owner of each finding using the split in Layer 1. Propose one fix: keep, replace with pointer, move or delete.
10. Write `docs/agent-reports/<date>-doc-sync.md` in everyday words. Explain each technical word once. Use a table: finding, file, quote, owner, fix. Stop and wait.

## Done checklist
- [ ] Every row of the report table has a file, a section and a quote (read the table).
- [ ] The report has 8 numbered results, one for each of steps 2 to 8 and the owner check.
- [ ] `git diff --stat` lists neither the PRD nor AGENTS.md before Lavanya says yes.
- [ ] `Get-Content docs/agent-reports/<date>-doc-sync.md` prints the report.

## Example
Lavanya adds F-21 to the PRD. Step 3 finds that Boundary 4 in AGENTS.md ends its range at F-20. The report row reads: AGENTS.md, Layer 4 item 4, quote "F-01 to F-20", owner AGENTS.md, fix "change the range to F-01 to F-21". The line is edited only after Lavanya says yes.