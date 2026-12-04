# Plan: Install Exact-Pinned Zod & Share Auth Validation Schemas

- Feature ID: F-01 (PRD §3.2 F-01, §3.4 S2)
- Applicable "Done when" lines:
  - `zod` installed with an exact pinned version in `package.json` (`pnpm check:pins` passes).
  - Shared `src/lib/auth-schemas.ts` validates contact (email/phone), 6-digit OTP code, `send-code`, `login`, and `signup` (including required `isAdult: true` and `acceptedTerms: true`).
  - Client (`authClient.ts`, `AuthFields.tsx`) and server API routes (`send-code`, `login`, `signup`) use the shared Zod schemas.
  - `pnpm verify` exits 0.
- EC and OQ IDs touched: None.
- Files to change:
  - `docs/agent-reports/2026-12-04-f-01-zod-validation-plan.md`
  - `package.json`, `pnpm-lock.yaml`
  - `src/lib/auth-schemas.ts`
  - `src/app/api/auth/send-code/route.ts`
  - `src/app/api/auth/login/route.ts`
  - `src/app/api/auth/signup/route.ts`
  - `src/components/AuthForm/authClient.ts`
- Paid calls needed: none.
