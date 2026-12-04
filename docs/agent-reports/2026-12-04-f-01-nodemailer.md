# Report: 2026-12-04-f-01-nodemailer

## Task and Feature ID
- Task: Install exact-pinned `nodemailer` (`10.6.3`) and `@types/nodemailer` (`8.0.2`), configure SMTP environment variables, and wire server-only email OTP delivery
- Feature ID: F-01 (PRD §3.2 F-01 email one-time code delivery, §4.1 Security & Privacy)
- Branch: `piece/scaffold-3-auth`

## Plan
- Confirmed `resend` was not installed in `package.json` (no uninstall needed).
- Installed exact-pinned `nodemailer@10.6.3` (dependency) and `@types/nodemailer@8.0.2` (devDependency).
- Added server-only SMTP variable names (`SMTP_HOST`, `SMTP_PORT`, `SMTP_SECURE`, `SMTP_USER`, `SMTP_PASS`, `SMTP_FROM`) to `.env.example` and appended empty keys to `.env.local` (preserving `DATABASE_URL` without inventing credentials or exposing secrets).
- Created `src/lib/mailer.ts` (`getSmtpConfig`, `sendOtpEmail`) and wired email OTP sending into `POST /api/auth/send-code` (skipping external sends when SMTP vars are empty or when `NODE_ENV === "test"`).

## Files changed
- `package.json`, `pnpm-lock.yaml`: Added exact-pinned `nodemailer@10.6.3` and `@types/nodemailer@8.0.2`.
- `.env.example`: Added `SMTP_HOST`, `SMTP_PORT`, `SMTP_SECURE`, `SMTP_USER`, `SMTP_PASS`, `SMTP_FROM` (names only).
- `.env.local` (gitignored, not committed): Appended empty SMTP variable keys while preserving `DATABASE_URL`.
- `src/lib/mailer.ts`: Server-only Nodemailer transporter and `sendOtpEmail`.
- `src/app/api/auth/send-code/route.ts`: Calls `sendOtpEmail` for email contacts when SMTP is configured.
- `docs/agent-reports/2026-12-04-f-01-nodemailer-plan.md` & `docs/agent-reports/2026-12-04-f-01-nodemailer.md`: Plan and completion report.

## Commands and outputs
```
$ pnpm build && pnpm typecheck && pnpm lint && pnpm format:check && pnpm check:pins && pnpm test && pnpm test:e2e && pnpm secrets:scan
✓ Compiled successfully in 8.7s
Finished TypeScript in 8.0s
$ tsc6 --noEmit
$ eslint .
$ prettier --check . — All matched files use Prettier code style!
$ node scripts/check-pins.mjs — All dependencies in package.json are pinned to exact versions.
$ vitest run — Test Files 4 passed (4), Tests 10 passed (10)
$ playwright test — 23 passed, 1 skipped (31.1s)
$ node scripts/secrets-scan.mjs — Secret scan passed: 0 findings.
```

## Done when lines
- [x] `nodemailer` (`10.6.3`) and `@types/nodemailer` (`8.0.2`) pinned to exact versions (`pnpm check:pins` exits 0): pass
- [x] All 6 server-only SMTP env variables configured in `.env.example` and `.env.local` (no `NEXT_PUBLIC_` prefix, no invented credentials, `.env.local` gitignored): pass
- [x] `src/lib/mailer.ts` wired into `POST /api/auth/send-code` with zero external calls during tests or when unconfigured: pass
- [x] `pnpm verify` exits 0 and `pnpm secrets:scan` finds 0 issues: pass

## Permissions requested
- Approved by Lavanya prior to installing `nodemailer` / `@types/nodemailer` and updating `.env.example` / `.env.local`.

## Open questions hit
- None

## Learn this (reading grade 8)
- **What was built:** We installed Nodemailer `10.6.3`, added all six SMTP settings (`SMTP_HOST`, `SMTP_PORT`, `SMTP_SECURE`, `SMTP_USER`, `SMTP_PASS`, `SMTP_FROM`) to `.env.example` and `.env.local`, and created a server-only mail helper (`src/lib/mailer.ts`) connected to `/api/auth/send-code`. Once you paste your SMTP details into `.env.local`, Sabi will email real 6-digit codes to students automatically.
- **Everyday comparison:** It is like connecting a postage meter to the mailroom — it stays idle until you load your mail server details, then sends out one-time pass letters automatically.
- **How to see it:** Fill in `SMTP_HOST`, `SMTP_PORT`, `SMTP_SECURE`, `SMTP_USER`, `SMTP_PASS`, and `SMTP_FROM` in `.env.local`, restart `pnpm dev`, and click "Send code" on `/auth` with an email address.
- **3 words from this piece:**
  - *SMTP:* The standard mail protocol servers use to send outgoing email.
  - *Transporter:* The Nodemailer object configured with your SMTP host, port, and login credentials.
  - *Server-only:* Code and secrets that run exclusively on the backend and never reach the browser.
- **Check before continue:** Open `.env.local` and fill in your SMTP provider's host, port, user, password, and sender address when you're ready to send live emails.

## Next piece
- Piece 4: Dashboard shell (`/dashboard`) with sidebar, empty chat area, non-functional chat input, and `/not-built-yet` shared stub.
