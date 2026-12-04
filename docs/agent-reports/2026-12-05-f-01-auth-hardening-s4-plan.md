# Plan: Stage 4 — OTP Purpose, Session Lifecycle & Phone Canonicalization (F-01)

- **Feature ID:** F-01 (Sign up, log in, OTP & session lifecycle)
- **Scope:** Final stage of the login workflow security audit remediation (schema change approved by Lavanya).
- **Lapses Addressed:**
  1. OTP scope not bound to flow purpose (`login` vs `signup`) (#8) — add `purpose` column to `OtpCode` and bind `purpose` into the OTP HMAC and query.
  2. Unbounded expired `Session` / `OtpCode` growth, no per-user session cap, no `revokeAllUserSessions`, Nigerian phone canonicalization, and duplicate `normalizeContact` helper (#12).
- **Files to Change:**
  - `prisma/schema.prisma` (+ migration `add_otp_purpose`)
  - `src/lib/auth-schemas.ts`
  - `src/lib/auth-crypto.ts`
  - `src/lib/auth.ts`
  - `src/app/api/auth/send-code/route.ts`, `login/route.ts`, `signup/route.ts`
  - `src/components/AuthForm/authClient.ts`, `AuthForm.tsx`
  - `tests/unit/f-01-auth.test.ts`, `tests/unit/f-01-auth-stage4.test.ts`
- **Paid calls needed:** None.
