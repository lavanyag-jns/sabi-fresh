# Report: 2026-12-04-f-01-auth-secret

## Task and Feature ID
- Task: Set up `AUTH_SECRET` in `.env.example` and `.env.local` and upgrade `hashSecret` to HMAC-SHA256 keyed by `AUTH_SECRET`
- Feature ID: F-01 (PRD §4.1 Security)
- Branch: `piece/scaffold-3-auth`

## Plan
- Added `AUTH_SECRET=` (name only) to `.env.example`.
- Generated a cryptographically random 32-byte `AUTH_SECRET` directly into gitignored `.env.local` without printing, logging, or exposing the secret value.
- Upgraded `hashSecret` in `src/lib/auth-crypto.ts` from plain SHA-256 to HMAC-SHA256 (`crypto.createHmac("sha256", getAuthSecret())`), throwing in production if `AUTH_SECRET` is unset.
- Added a unit test in `tests/unit/f-01-auth.test.ts` verifying HMAC keying and the production missing-secret error.

## Files changed
- `.env.example`: Added `AUTH_SECRET=`.
- `.env.local` (gitignored, not committed): Generated random 32-byte `AUTH_SECRET` silently.
- `src/lib/auth-crypto.ts`: Upgraded `hashSecret` to HMAC-SHA256 keyed by `AUTH_SECRET` with production guard.
- `tests/unit/f-01-auth.test.ts`: Added HMAC keying and production missing-secret unit test.
- `docs/agent-reports/2026-12-04-f-01-auth-secret-plan.md` & `docs/agent-reports/2026-12-04-f-01-auth-secret.md`: Plan and completion report.

## Commands and outputs
```
$ pnpm build && pnpm typecheck && pnpm lint && pnpm format:check && pnpm check:pins && pnpm test && pnpm test:e2e && pnpm secrets:scan
✓ Compiled successfully in 9.1s
Finished TypeScript in 8.0s
$ tsc6 --noEmit
$ eslint .
$ prettier --check . — All matched files use Prettier code style!
$ node scripts/check-pins.mjs — All dependencies in package.json are pinned to exact versions.
$ vitest run — Test Files 4 passed (4), Tests 11 passed (11)
$ playwright test — 23 passed, 1 skipped (32.4s)
$ node scripts/secrets-scan.mjs — Secret scan passed: 0 findings.
```

## Done when lines
- [x] `AUTH_SECRET=` added to `.env.example` and random 32-byte secret written silently to gitignored `.env.local`: pass
- [x] `hashSecret` uses HMAC-SHA256 keyed by `AUTH_SECRET` and requires it in production: pass (verified in `tests/unit/f-01-auth.test.ts`)
- [x] `.env.local` remains untracked; `pnpm secrets:scan` finds 0 issues: pass
- [x] `pnpm verify` exits 0: pass

## Permissions requested
- Approved by Lavanya prior to modifying `.env.example` / `.env.local` and wiring HMAC-SHA256.

## Open questions hit
- None

## Learn this (reading grade 8)
- **What was built:** We added a private `AUTH_SECRET` key to `.env.local` (never printed or committed) and upgraded OTP and session hashing to HMAC-SHA256 keyed with that secret. Even if someone ever saw the database hashes, they cannot guess or match codes without your private `AUTH_SECRET`.
- **Everyday comparison:** It is like sealing every envelope not just with wax, but with a private stamp that only your server owns.
- **How to see it:** Run `pnpm test` to see the new HMAC keying and production guard test pass. When deploying to Vercel later, add a fresh 32-byte `AUTH_SECRET` in your Vercel environment variables.
- **3 words from this piece:**
  - *HMAC:* A keyed hash that mixes a secret key into the scramble so hashes cannot be forged without the key.
  - *Entropy:* True randomness used to generate unguessable secret keys.
  - *Production guard:* A safety check that refuses to run in production if a required secret is missing.
- **Check before continue:** Confirm `git status` never lists `.env.local` and remember to set `AUTH_SECRET` in production hosting when deploying.

## Next piece
- Piece 4: Dashboard shell (`/dashboard`) with sidebar, empty chat area, non-functional chat input, and `/not-built-yet` shared stub.
