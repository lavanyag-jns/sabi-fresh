# Plan: Nodemailer Ethereal Dev Inbox & Separate Production SMTP (F-01)

- **Feature ID:** F-01 (OTP email delivery)
- **Goal:** Use Nodemailer's free Ethereal test inbox automatically in `NODE_ENV === "development"` (logging only the preview URL to stdout), keep `NODE_ENV === "production"` strictly on `SMTP_*` env vars (ready for Brevo SMTP), and leave `.env.local`, auth logic, DB schema, and email templates untouched.
- **Files to Change:**
  - `src/lib/mailer.ts`
  - `tests/unit/f-01-mailer.test.ts`
- **Paid calls needed:** None.
