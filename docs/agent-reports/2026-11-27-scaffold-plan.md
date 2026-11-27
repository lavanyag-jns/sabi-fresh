# Scaffold Plan — 2026-11-27

**Task:** Build the empty shell of the Sabi web app.
**Feature ID:** None (scaffold only — approved as a one-off per Q1-A, Boundary 4 exception).
**Branch prefix:** `piece/scaffold-<n>-<slug>`
**Commit format:** `type(scaffold): summary` (one-off override for this task only)
**Loop rounds:** 5 (overrides the AGENTS.md default of 3, for this task only)

---

## Decisions locked (all 14 Q&A)

| Q | Answer | Decision |
|---|---|---|
| 1 | A | Scaffold approved as one-off; Lavanya updates the PRD afterwards |
| 2 | A | Rename `docs/Sabi_PRD_v0.3.md` → `docs/PRD.md` in P0 |
| 3 | B | Login + signup with one-time-code fields only; no forgot/reset-password pages |
| 4 | A | TypeScript 6 via BD-2 alias (`@typescript/typescript6`) for stable Next.js builds |
| 5 | A | Marketing pages use placeholder text marked `[placeholder]` |
| 6 | C | Hero headline: "Ask. Research. Check. All in one place." |
| 7 | Custom | Logo = inline SVG using the word "Sabi" in styled text |
| 8 | A | Plain CSS + CSS Modules; no new styling package |
| 9 | C | Skip P5 (database); provider TBD |
| 10 | B | Skip Prisma entirely for this scaffold |
| 11 | A | File/line limit waived for auto-generated files; hand-written files stay under 5 files / 200 lines per piece |
| 12 | A | Four sidebar links: New chat, History, Study mode, Settings. Three → shared "Not built yet" page |
| 13 | A | Forms validate fields then show "This is not connected yet." — no real backend call |
| 14 | A | Lavanya installs gitleaks; script uses `gitleaks detect` |

---

## PRD open questions and edge cases this scaffold touches

| ID | Why it touches this scaffold |
|---|---|
| OQ-01 | Build start date not decided; scaffold is exploratory, not launch-bound |
| OQ-04 | Age-confirmation box and Terms box appear on signup (shells only today) |
| OQ-08 | Payment provider TBD — no payment screen built in this scaffold |

No EC IDs apply to a pure shell with no AI, payment, or database logic.

---

## Screen → PRD §3.4 mapping

| Route | PRD Screen | S-ID | Note |
|---|---|---|---|
| `/` | Landing page | S1 | Hero only; no pricing section yet |
| `/login` | Sign-up and login | S2 | One-time-code field only (Q3-B) |
| `/signup` | Sign-up and login | S2 | Age box + Terms box + phone/email + code field |
| `/dashboard` | Chat | S4 | Shell: sidebar + empty main + chat input |
| `/not-built-yet` | — | No PRD screen | Shared stub for History, Study mode, Settings sidebar links |
| `/pricing` | — | No PRD screen | Outside PRD §3.4; approved Q1-A |
| `/testimonials` | — | No PRD screen | Outside PRD §3.4; approved Q1-A |
| `/about` | — | No PRD screen | Outside PRD §3.4; approved Q1-A |
| `/faq` | — | No PRD screen | Outside PRD §3.4; approved Q1-A |

---

## Pieces and files

### P0 — Setup
**Branch:** `piece/scaffold-0-setup`

| File | Action | Hand-written? |
|---|---|---|
| `docs/Sabi_PRD_v0.3.md` → `docs/PRD.md` | Rename (git mv) | No |
| `docs/agent-reports/TEMPLATE.md` | Create | Yes |
| `package.json` | Create (via `create-next-app`, then edited) | Partially |
| `tsconfig.json` | Generated + alias patch for BD-2 | No |
| `next.config.ts` | Generated | No |
| `.eslintrc.json` / `eslint.config.mjs` | Generated + rules | Partially |
| `.prettierrc` | Create | Yes |
| `.gitignore` | Generated + `.env.local` check | Partially |
| `.env.example` | Create (names only) | Yes |
| `vitest.config.ts` | Create | Yes |
| `playwright.config.ts` | Create | Yes |
| `scripts/check-pins.mjs` | Create | Yes |
| `tests/budgets.ts` | Create | Yes |
| `tests/e2e/screens.ts` | Create | Yes |
| `tests/helpers/syllables.ts` | Create | Yes |
| `tests/unit/budgets-match-prd.test.ts` | Create | Yes |
| Folder stubs: `src/app/`, `src/components/`, `src/lib/`, `src/lib/prompts/`, `src/content/`, `docs/context/`, `tests/ai-sets/` | Create | No |

> File/line limit: waived for generated files (Q11-A). Hand-written files are each under 100 lines.

---

### P1 — Look and home
**Branch:** `piece/scaffold-1-look-home`

| File | Action |
|---|---|
| `src/styles/tokens.css` | Create — all colour, size, space tokens |
| `src/app/globals.css` | Create — base reset, imports tokens |
| `src/components/Header/Header.tsx` | Create — logo SVG, nav links, Login + Sign up buttons, mobile hamburger |
| `src/components/Header/Header.module.css` | Create |
| `src/app/page.tsx` | Create — hero section only |
| `src/app/page.module.css` | Create |
| `src/content/home.ts` | Create — all hero text strings |
| `src/content/nav.ts` | Create — all navigation labels |
| `tests/e2e/scaffold-screens.e2e.ts` | Add hero height + header checks |
| `tests/unit/copy-grade.test.ts` | Create — Flesch-Kincaid grade check |
| `tests/unit/no-text-in-code.test.ts` | Create — no JSX string literals |

---

### P2 — Marketing pages
**Branch:** `piece/scaffold-2-marketing`

| File | Action |
|---|---|
| `src/app/pricing/page.tsx` | Create |
| `src/app/testimonials/page.tsx` | Create |
| `src/app/about/page.tsx` | Create |
| `src/app/faq/page.tsx` | Create |
| `src/content/marketing.ts` | Create — all `[placeholder]` strings for the 4 pages |
| `src/app/marketing.module.css` | Create — shared layout for the 4 pages |

---

### P3 — Auth pages
**Branch:** `piece/scaffold-3-auth`

| File | Action |
|---|---|
| `src/app/login/page.tsx` | Create — phone/email field, one-time-code field, submit |
| `src/app/signup/page.tsx` | Create — phone/email, code, age box, Terms box, submit |
| `src/components/AuthForm/AuthForm.tsx` | Create — shared form shell |
| `src/components/AuthForm/AuthForm.module.css` | Create |
| `src/content/auth.ts` | Create — all label, button, error strings |

---

### P4 — Dashboard shell
**Branch:** `piece/scaffold-4-dashboard`

| File | Action |
|---|---|
| `src/app/dashboard/page.tsx` | Create — sidebar + empty main + chat input |
| `src/app/dashboard/page.module.css` | Create |
| `src/app/not-built-yet/page.tsx` | Create — stub page |
| `src/components/Sidebar/Sidebar.tsx` | Create — logo link, 4 nav links |
| `src/components/Sidebar/Sidebar.module.css` | Create |
| `src/components/ChatInput/ChatInput.tsx` | Create — textarea + send button, no AI call |
| `src/components/ChatInput/ChatInput.module.css` | Create |
| `src/content/dashboard.ts` | Create — sidebar labels, placeholder text |

> P5 (Prisma + database) is skipped (Q9-C, Q10-B).

---

## Package table

> Source for all versions: `pnpm view <package> version`, run 2026-11-27.

| Package | Exact version | What it does | In stack? |
|---|---|---|---|
| `next` | 16.2.12 | Web framework — routing, server, build | **Yes** |
| `react` | 19.3.1 | UI library (installed by Next.js) | **Yes** |
| `react-dom` | 19.3.1 | DOM renderer (installed by Next.js) | **Yes** |
| `@typescript/typescript6` | 6.0.2 | TypeScript 6 shim — BD-2 alias so Next.js builds work | **Yes** (BD-2 covers this) |
| `vitest` | 5.1.2 | Unit test runner | **Yes** |
| `@vitejs/plugin-react` | 6.3.0 | Vitest plugin to handle JSX in unit tests | **NOT IN STACK** — needed by Vitest |
| `@playwright/test` | 1.65.1 | Browser test runner | **Yes** |
| `@axe-core/playwright` | 4.14.1 | Accessibility checker in Playwright | **Yes** ("axe checker" in stack) |
| `axe-core` | 4.14.1 | Core axe engine (peer dep of above) | **Yes** |
| `eslint` | 10.15.0 | Linter | **Yes** |
| `eslint-config-next` | 16.4.6 | Next.js ESLint rules (ships with Next.js) | **Yes** (bundled) |
| `typescript-eslint` | 8.74.0 | ESLint plugin for TypeScript | **NOT IN STACK** — needed to lint TS |
| `prettier` | 3.10.1 | Code formatter | **Yes** |

> **Two NOT-IN-STACK packages:** `@vitejs/plugin-react` and `typescript-eslint`.
> Both are standard tooling companions to Vitest and ESLint respectively.
> I am flagging them here as required by Boundary 2. Plan approval = approval to install them.

---

## AGENTS.md edits outside Tech stack / Commands

None required before P0 starts.

After each piece passes `pnpm verify`, I will add the installed exact versions to the Tech stack table (self-update rule). No edits to Boundaries or the PRD.

**One-time overrides for this scaffold only** (recorded here, not in AGENTS.md):
1. Branch naming: `piece/scaffold-<n>-<slug>` instead of `piece/<F-id>-<slug>`
2. Commit format: `type(scaffold): summary` instead of `type(F-xx): summary`
3. Loop rounds: 5 instead of 3
4. File/line limit: waived for auto-generated files; hand-written files stay under limit

---

## Done-when checklist (from task `<done_when>`)

- [ ] `pnpm verify` exits 0
- [ ] `pnpm dev` opens `http://localhost:3000`
- [ ] Browser test visits every route and finds one `<h1>` on each
- [ ] Home page hero is `min-height: 100svh` at 360 × 640 and 1920 × 1080
- [ ] Every marketing page has: logo, 4 page links, Login button, Sign up button, links lead to correct pages
- [ ] Login ↔ signup link to each other; sidebar logo links home
- [ ] Dashboard has sidebar, empty main area, chat input that sends nothing
- [ ] Every screen passes axe at 360 px and 1920 px
- [ ] Every screen passes data budget test and copy-grade test
- [ ] `Select-String` finds no colour value in `src/` outside `src/styles/tokens.css`
- [ ] No-text-in-code test passes
- [ ] `pnpm secrets:scan` exits 0
- [ ] New scripts are in AGENTS.md Commands table
- [ ] Installed versions are in AGENTS.md Tech stack
- [ ] Every piece has a report in `docs/agent-reports/`

---

*Waiting for Lavanya's approval before any file is created or any install is run.*
