# AGENTS.md: Sabi

## Layer 1: Project summary and context map
Sabi: AI chat web app for Nigerian undergraduates. What it is: PRD §1.1. Owner: Lavanya.
The PRD is the source of truth. If this file and the PRD disagree, the PRD wins, and you must tell Lavanya.
Cite the PRD as `PRD §section ID`. Never copy PRD text into this file or into code comments.
This file matches PRD version 0.3. Check: `Select-String -Path docs/PRD.md -Pattern '^Version 0.3'` prints 1 line. If it prints nothing, stop and ask Lavanya.

| Read | When |
|---|---|
| `AGENTS.md`, then the newest file in `docs/agent-reports/` | Start of every session |
| `docs/PRD.md` (read-only) | Every task, only the sections below |
| PRD §3.1 scope, release plan, current release | Before choosing a task |
| PRD §3.2 features and "Done when" | Before every plan; tests come from these lines |
| PRD §3.3 AI rules R1 to R19 | Any task that sends or shows AI model text |
| PRD §3.4 screens and flows | Any screen, route or error state |
| PRD §4.1 quality rules, cost check, test sets, launch gates | Before every "done" |
| PRD §4.2 technology, §4.3 context files | Before adding a tool, or using a file marked "Not started" |
| PRD §5.2 edge cases, §5.3 open questions | Before every plan: list the EC and OQ IDs it touches |

## Layer 2: Tech stack, versions, installation, commands, folders
### Tech stack and versions
Machine: Windows, shell PowerShell (BD-1). Use only `pnpm` scripts. Never use bash-only syntax.
| Tool | Version | Decided by |
|---|---|---|
| Node.js, pnpm | 26.x LTS, 11.x; exact versions in `package.json` (`engines`, `packageManager`) | Lavanya 2026-11-18 |
| TypeScript | 6.0.2 (aliased to @typescript/typescript6 via BD-2) | Lavanya 2026-11-18 |
| Next.js, React | Next.js 16.2.12; React 19.3.1 | Lavanya; PRD §4.2 |
| Vitest, Playwright, axe checker, ESLint, Prettier | Vitest 5.1.2, Playwright 1.65.1, axe-core 4.14.1, ESLint 10.15.0, Prettier 3.10.1 | Lavanya 2026-11-18 |
| Vercel, GitHub Actions | no version | Lavanya 2026-11-18 |
| Database, SMS, payments, gitleaks, AI models | TBD, ask Lavanya (payments: PRD §5.3 OQ-08; models: PRD §4.2) | open |
### Installation (fresh checkout; each step prints the stated result)
1. `node -v` prints v26.x; `pnpm -v` prints 11.x. 2. `pnpm install --frozen-lockfile` exits 0.
3. Copy `.env.example` to `.env.local`; fill values only with what Lavanya gives you. 4. `pnpm verify` exits 0.
Scripts do not exist yet. Piece 0 creates them. Use no command that is not in this table.
### Commands
| Task | Command | Pass means |
|---|---|---|
| Run locally | `pnpm dev` | `http://localhost:3000` loads |
| Build, type check | `pnpm build`; `pnpm typecheck` | exit 0 |
| Lint, format, pins | `pnpm lint`; `pnpm format:check`; `pnpm check:pins` | exit 0 |
| Unit tests | `pnpm test` | exit 0, 0 failed |
| Browser tests | `pnpm test:e2e` | exit 0, 0 failed |
| Secret scan | `pnpm secrets:scan` | exit 0, 0 findings (tool TBD) |
| AI test sets (paid) | `pnpm test:ai <set>` (created when `tests/ai-sets/` has files) | pass mark in the PRD "Done when" line |
| Verify all | `pnpm verify` = build, typecheck, lint, format:check, check:pins, test, test:e2e, secrets:scan, in that order | exit 0 |
### Folder structure
```
docs/PRD.md          the PRD, read-only
docs/agent-reports/  one report per piece, plus TEMPLATE.md
docs/context/        PRD §4.3 files that are documents (BD-3)
src/app/             routes and screens (PRD §3.4)
src/components/      shared interface parts
src/lib/             server logic: AI calls, sources, credits, payments
src/lib/prompts/     Sabi's own AI instructions (PRD §3.3, §4.3) (BD-3)
src/content/         all user-facing text
tests/unit/          *.test.ts          tests/e2e/   *.e2e.ts
tests/ai-sets/       test sets T1 to T9 (PRD §4.1) (BD-3)
scripts/             project scripts only
.env.example         variable names only
```

## Layer 3: Coding conventions and security
### Coding conventions (limits are BD-5)
- TypeScript `strict: true`; `any` is a lint error. Check: `pnpm typecheck`, `pnpm lint`.
- Function at most 40 lines, file at most 300 lines, complexity at most 10. Check: ESLint rules `max-lines-per-function`, `max-lines`, `complexity`.
- No `console.*`, unused variables, unused imports, or commented-out code in commits. Check: `pnpm lint`.
- Dependency versions are exact: no `^` or `~` in `package.json`. Check: `pnpm check:pins`.
- Feature tests are named by feature ID, for example `f-05-citation-check.test.ts`. Cross-cutting tests are named by PRD section, for example `s4-1-data-budget.e2e.ts`.
- User-facing text lives only in `src/content/`. Check: `copy-grade.test.ts` fails if a string is above the reading grade in PRD §4.1, Accessibility row.
- Every screen in PRD §3.4 passes the automated accessibility check in PRD §4.1, Accessibility row. Check: `pnpm test:e2e`.
- Page and answer sizes stay within PRD §4.1, Data budget row. Check: `s4-1-data-budget.e2e.ts`.
- Commit subject format: `type(F-xx): summary`, with type feat, fix, test, docs or chore. Check: `git log -1`.
### Security and secrets
- Secrets live only in `.env.local`, which is in `.gitignore`. Check: `git ls-files .env.local` prints nothing.
- Secret variable names never start with `NEXT_PUBLIC_`. AI, search, SMS and payment calls run on the server only.
- Never print, log or commit a secret value. `pnpm secrets:scan` exits 0 before every commit.
- Logs and analytics events follow PRD §4.1, Privacy row. Check: `privacy-payload.test.ts`.
- Payment code follows PRD §4.1, Security row. Check: `payment-storage.test.ts`. Admin routes follow PRD §3.2 F-16. Check: `f-16-admin-login.e2e.ts`.

## Layer 4: Boundaries
1. Run `pnpm verify` before saying "done". Paste its output in the report. No output, no "done".
2. Stop and ask Lavanya before: deleting any file; any database or schema change; adding or upgrading a dependency; changing environment variables; changing payment code; any paid AI, search or SMS call (test-set runs and the PRD §4.1 cost pilot included) that an approved plan does not list; editing `docs/PRD.md`; editing this Boundaries section. Write each request in the report, then wait.
3. Never push secret keys. `pnpm secrets:scan` must exit 0. Never run `git push` unless Lavanya says so in the current task. Never merge.
4. Never build outside the PRD. Name the feature ID (F-01 to F-20) in the plan and build only features in the current release (PRD §3.1, "Current release"). No fitting ID: stop and ask. Only piece 0 (scripts, config, folders, `.env.example`, `.gitignore`) needs no ID.
5. Stop and ask when a task depends on an open question in PRD §5.3, or on a TBD row in Tech stack.
6. Never build an OUT item (PRD §3.1). Never open public sign-up before every launch gate in PRD §4.1 passes.
7. Never run `git reset --hard`, `git clean`, or `git push --force`. Never use a command missing from the Commands table. Never invent a version.

## Layer 5: Workflow, definition of done, reporting, self-update
### Workflow
1. Read this file, the newest report, and the PRD sections for the task (Layer 1 map).
2. Plan before any code. Save `docs/agent-reports/<date>-<F-id>-<piece>-plan.md` (and Antigravity's plan artifact, if it makes one). It lists: feature ID, files to change, applicable "Done when" lines, EC and OQ IDs, tests to write, paid calls needed. Stop for approval if Layer 4 item 2 applies.
3. Work on branch `piece/<F-id>-<slug>` (BD-4). Build one piece: one feature, or one testable part of it. Limit: 5 files and 200 changed lines (BD-5). Check: `git diff --stat`.
4. Run the loop below. Then write the report and stop. Start the next piece only after Lavanya replies.
5. Lavanya merges by pull request. CI runs `pnpm verify` on every pull request (BD-4).
### Definition of done (loop, at most 3 rounds)
- Round: write tests from the "Done when" lines, build, run `pnpm verify`, compare each "Done when" line with the result, fix.
- If round 3 still fails: stop, make no more changes, report what failed.
- Done means all four: `pnpm verify` exits 0; each applicable "Done when" line is marked pass with evidence, or "not run, needs approval" for a paid test-set run; `pnpm secrets:scan` exits 0; the report file exists.
### Reporting
Every piece ends with `docs/agent-reports/<date>-<F-id>-<piece>.md` and the same summary in chat. Fields: task and feature ID; plan; files changed; commands and outputs; each "Done when" line as pass or fail with evidence; permissions requested; open questions hit; next piece.
### Self-update
- On a failing command, a wrong version, or a rule broken twice, write the exact edit to this file in the report.
- Apply it yourself only in Tech stack, Commands and Lessons, after `pnpm verify` passes with it, and only if this file stays under 150 lines. Check: `(Get-Content AGENTS.md).Count`.
- Never edit Boundaries or the PRD without Lavanya's permission. Log each self-edit under Lessons with the date.
### Open build decisions (Lavanya answers; the agent stops on these only if a task depends on one)
- BD-1: shell is PowerShell. BD-2: TypeScript 7.0.x with the alias above, or 6.0.x.
- BD-3: the three added folders in Folder structure. BD-4: branch name `piece/<F-id>-<slug>`; CI is GitHub Actions running `pnpm verify`.
- BD-5: limits of 40 lines, 300 lines, complexity 10, and a piece of 5 files and 200 changed lines.
### Lessons
- 2026-11-27: Pinned installed versions in Tech stack: Next.js 16.2.12, React 19.3.1, Vitest 5.1.2, Playwright 1.65.1, axe-core 4.14.1, ESLint 10.15.0, Prettier 3.10.1, TypeScript 6.0.2 via BD-2 alias. Next.js 16 uses direct eslint and tsc6 for typecheck.
