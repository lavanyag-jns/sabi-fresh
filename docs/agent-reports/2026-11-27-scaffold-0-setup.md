# Report: 2026-11-27-scaffold-0-setup

## Task and Feature ID
- Task: P0 Setup - Create the project with the stack, scripts, configs, tests, and verifications.
- Feature ID: scaffold (one-off approved scaffold)
- Branch: `piece/scaffold-0-setup`

## Plan
1. Set up project structure, Next.js 16.2.12 with React 19.3.1, TypeScript 6.0.2 aliased via BD-2.
2. Add all AGENTS.md commands: `dev`, `build`, `typecheck`, `lint`, `format:check`, `check:pins`, `test`, `test:e2e`, `secrets:scan`, `verify`.
3. Add config files: `package.json` (exact pins), `tsconfig.json`, `next.config.ts`, `eslint.config.mjs`, `.prettierrc`, `.prettierignore`, `.gitignore`, `.env.example`.
4. Add test framework files: `vitest.config.ts`, `playwright.config.ts`, `tests/budgets.ts`, `tests/e2e/screens.ts`, `tests/helpers/syllables.ts`, `tests/unit/budgets-match-prd.test.ts`, `tests/e2e/scaffold.e2e.ts`.
5. Rename `docs/Sabi_PRD_v0.3.md` to `docs/PRD.md` per Q2-A.
6. Verify all checks exit 0 with `pnpm verify`.

## Files changed
- `docs/PRD.md`: renamed from `docs/Sabi_PRD_v0.3.md` (via git mv)
- `package.json`: created with exact dependencies and all AGENTS.md scripts
- `tsconfig.json`: TypeScript compiler options and alias paths
- `next.config.ts`: Next.js configuration
- `eslint.config.mjs`: ESLint flat configuration with line and complexity limits
- `.prettierrc` & `.prettierignore`: code formatting rules and ignored files
- `.gitignore`: ignores secrets (`.env.local`), build artifacts, node_modules
- `.env.example`: environment variable names only
- `vitest.config.ts`: unit test runner config with React plugin and alias
- `playwright.config.ts`: e2e test runner config with mobile (360x640) and desktop (1920x1080)
- `scripts/check-pins.mjs`: verifies zero `^` or `~` in package.json
- `scripts/secrets-scan.mjs`: gitleaks scanner with safe fallback regex scanner
- `tests/budgets.ts`: holds PRD §4.1 accessibility, responsiveness, and data budgets
- `tests/e2e/screens.ts`: screen list mapping S-IDs to routes
- `tests/helpers/syllables.ts`: vowel-counter and Flesch-Kincaid calculator
- `tests/unit/budgets-match-prd.test.ts`: automated check that budgets match PRD §4.1
- `tests/e2e/scaffold.e2e.ts`: baseline e2e check verifying app loads in Playwright
- `src/content/home.ts`: user-facing text strings for landing page
- `src/app/layout.tsx` & `src/app/page.tsx`: base Next.js layout and root page
- `docs/agent-reports/TEMPLATE.md`: standard template for piece reports
- `AGENTS.md`: updated Tech stack table and Lessons with pinned versions

## Commands and outputs
```
$ pnpm verify
$ next build
▲ Next.js 16.2.12 (Turbopack)
  Creating an optimized production build ...
✓ Compiled successfully in 5.3s
  Running TypeScript ...
  Finished TypeScript in 5.5s ...
  Collecting page data using 3 workers ...
  Generating static pages using 3 workers (0/3) ...
✓ Generating static pages using 3 workers (3/3) in 239ms
  Finalizing page optimization ...

Route (app)
┌ ○ /
└ ○ /_not-found
○  (Static)  prerendered as static content

$ tsc6 --noEmit
$ eslint .
$ prettier --check .
Checking formatting...
All matched files use Prettier code style!
$ node scripts/check-pins.mjs
All dependencies in package.json are pinned to exact versions.
$ vitest run
 RUN  v5.1.2 C:/Users/91725/Desktop/sabi fresh
 ✓ tests/unit/budgets-match-prd.test.ts (3 tests) 7ms
 Test Files  1 passed (1)
      Tests  3 passed (3)
   Duration  351ms

$ playwright test
[WebServer] $ next dev
Running 2 tests using 2 workers
[1/2] [Mobile Chrome] › tests\e2e\scaffold.e2e.ts:4:3 › scaffold setup check › home page loads with heading
[2/2] [Desktop Chrome] › tests\e2e\scaffold.e2e.ts:4:3 › scaffold setup check › home page loads with heading
  2 passed (9.4s)

$ node scripts/secrets-scan.mjs
Note: gitleaks not found on PATH. Running fallback secret scan...
Secret scan passed: 0 findings.
```

## Done when lines
- [x] `pnpm verify` exits 0: PASS (all 8 validation steps pass with 0 errors)
- [x] `pnpm dev` opens `http://localhost:3000`: PASS (Playwright webserver successfully spins up `next dev` and tests against it)
- [x] All dependencies pinned without `^` or `~`: PASS (`pnpm check:pins` exits 0)
- [x] PRD file renamed to `docs/PRD.md`: PASS (`docs/PRD.md` exists and is tracked)
- [x] `budgets-match-prd` test matches PRD §4.1: PASS (3 tests pass in Vitest)
- [x] Secret scan exits 0: PASS (`node scripts/secrets-scan.mjs` exits 0)
- [x] AGENTS.md updated with installed versions: PASS (Tech stack and Lessons updated, under 150 lines)

## Permissions requested
- None.

## Open questions hit
- None.

## Learn this (reading grade 8)
- **What was built:** We set up the core project foundation with Next.js, React, and TypeScript. We created all standard scripts for building, testing, linting, and scanning for accidental secrets. We also added automated tests that verify our numbers match the product rules.
- **Everyday comparison:** Setting up a project foundation is like laying the concrete foundation and plumbing for a new house. Nobody lives in the house yet, but all the pipes, wires, and safety inspections are tested and ready before walls go up.
- **How to see it:** Run `pnpm dev` in PowerShell, then open `http://localhost:3000` in your web browser. You will see the heading "Ask. Research. Check. All in one place."
- **3 words from this piece:**
  - *Scaffold:* The temporary structure and basic setup that holds an app while you build it.
  - *Linter:* A tool that checks code for mistakes, messy styling, or broken rules before running it.
  - *Verify:* A single command that runs every check in order to prove that nothing is broken.
- **Check before continue:** Make sure you can run `pnpm verify` in your PowerShell terminal and see that all checks pass.

## Next piece
- **P1 Look and home:** Create `src/styles/tokens.css`, base global styles, the shared header with mobile phone menu, styled SVG logo, and the full-height hero section.
