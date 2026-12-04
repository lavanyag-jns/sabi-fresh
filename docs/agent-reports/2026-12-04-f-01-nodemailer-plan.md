# Plan: Install Exact-Pinned Nodemailer & Configure SMTP Environment Variables

- Feature ID: F-01 (PRD §3.2 F-01 email one-time code delivery, §4.1 Security & Privacy)
- Note on `resend`: `resend` is not currently installed in `package.json`, so no uninstall is required.
- Permissions requested (AGENTS.md Layer 4, item 2):
  1. Add exact-pinned dependencies: `nodemailer` (dependency) and `@types/nodemailer` (devDependency).
  2. Add server-only SMTP environment variable names (no `NEXT_PUBLIC_` prefix, no invented credentials) to `.env.example` and empty keys to `.env.local`:
     - `SMTP_HOST`
     - `SMTP_PORT`
     - `SMTP_SECURE`
     - `SMTP_USER`
     - `SMTP_PASS`
     - `SMTP_FROM`
  3. Optional scope confirmation: create `src/lib/mailer.ts` and wire email OTP sending into `POST /api/auth/send-code` when SMTP credentials are configured (skipping external sends when unconfigured or during tests).
- EC and OQ IDs touched: None (server-only SMTP config; no secrets committed).
- Paid calls needed: none during setup or automated tests.
