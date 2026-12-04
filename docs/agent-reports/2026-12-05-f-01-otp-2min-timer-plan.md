# Plan: 2-Minute OTP Expiry & Live UI Countdown Timer (F-01)

- **Feature ID:** F-01 (Sign up and Log in OTP verification)
- **Goal:** Set all auth OTP codes to expire in 2 minutes (120 seconds) on the server and email, and display a live `2:00` → `0:00` countdown timer in both auth forms whenever a code is sent.
- **Files to Change:**
  - `src/lib/auth.ts` (`OTP_TTL_MS = 2 * 60 * 1000`, `OTP_TTL_SECONDS = 120`)
  - `src/content/email.ts` (update email expiry copy from 10 minutes to 2 minutes)
  - `src/content/auth.ts` (`codeExpiresPrefix`, `codeExpiredNotice`)
  - `src/app/api/auth/send-code/route.ts` (return `expiresInSeconds: OTP_TTL_SECONDS`)
  - `src/components/AuthForm/authClient.ts`, `useRetryCooldown.ts`, `AuthFields.tsx`, `AuthForm.tsx`
  - `tests/unit/f-01-auth.test.ts`, `tests/e2e/auth.e2e.ts`
- **Paid calls needed:** None.
