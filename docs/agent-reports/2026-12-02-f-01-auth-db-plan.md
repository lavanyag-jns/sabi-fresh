# Plan: F-01 Database User Table & Connected Authentication System

- Feature ID: F-01 (PRD §3.2 F-01 Sign-up and login, §3.4 S2, §4.1 Security & Privacy)
- Applicable "Done when" lines:
  - Sign-up cannot finish unless both boxes are ticked: "I am 18 or older" and "I accept the Terms and Privacy Notice" (server-enforced + UI-enforced).
  - A user who enters a wrong code 5 times is locked out for 15 minutes and sees a message saying so (server-enforced in `OtpCode`).
  - Users are saved in PostgreSQL (`User` table), one-time codes are stored hashed (`OtpCode` table), and login creates an `HttpOnly` session (`Session` table).
  - No phone numbers, emails, or OTP codes are logged (PRD §4.1 Privacy).
  - `pnpm verify` exits 0.
- EC and OQ IDs touched:
  - EC-11 (one-time code resend), OQ-04 (18+ confirmation required).
  - Tech stack TBD: SMS/email delivery provider not yet chosen, so local dev returns a preview OTP code with zero paid SMS/email calls.
- Permissions requested (AGENTS.md Layer 4, item 2):
  1. Add exact-pinned dependencies required by Prisma 7 PostgreSQL driver adapter: `@prisma/adapter-pg`, `pg`, and `@types/pg` (devDependency).
  2. Update `prisma/schema.prisma` with `User`, `OtpCode`, and `Session` models and push/migrate to local PostgreSQL (`sabi`).
- Files to change (after approval):
  - `package.json`, `pnpm-lock.yaml`
  - `prisma/schema.prisma`
  - `src/lib/db.ts`, `src/lib/auth.ts`
  - `src/app/api/auth/send-code/route.ts`, `src/app/api/auth/signup/route.ts`, `src/app/api/auth/login/route.ts`, `src/app/api/auth/me/route.ts`, `src/app/api/auth/logout/route.ts`
  - `src/content/auth.ts`, `src/components/AuthForm/AuthForm.tsx`
  - `tests/unit/f-01-auth.test.ts`, `tests/e2e/auth.e2e.ts`
- Paid calls needed: none.
