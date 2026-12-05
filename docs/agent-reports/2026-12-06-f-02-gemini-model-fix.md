# Report: Fix Gemini Chat 404 Model Error (F-02)

## Task and Feature ID
- **Feature ID:** PRD §3.2 F-02 (`src/lib/ai/gemini.ts`)
- **Root Cause:** Google's Gemini API returned `404 NOT_FOUND` for `models/gemini-2.5-flash` (retired for new keys) and directed callers to `models/gemini-3.5-flash-lite`.
- **Fix:** Verified live streaming succeeds with `gemini-3.5-flash-lite`, updated `DEFAULT_GEMINI_MODEL` in `src/lib/ai/gemini.ts`, updated `GEMINI_MODEL=gemini-3.5-flash-lite` in local `.env.local` (gitignored), and updated `tests/unit/f-02-gemini-prep.test.ts`.

## Commands and Outputs

### Live SDK Stream Check
```text
GEMINI_MODEL: gemini-3.5-flash-lite
STREAM OK: "OK."
```

### `pnpm verify`
```text
$ pnpm build && pnpm typecheck && pnpm lint && pnpm format:check && pnpm check:pins && pnpm test && pnpm test:e2e && pnpm secrets:scan
✓ Compiled successfully in 14.3s
✓ Generating static pages using 3 workers (12/12) in 742ms
$ tsc6 --noEmit
$ eslint .
$ prettier --check .
All matched files use Prettier code style!
$ node scripts/check-pins.mjs
All dependencies in package.json are pinned to exact versions.
$ vitest run
 Test Files  14 passed (14)
      Tests  49 passed (49)
$ playwright test
  1 skipped
  29 passed (54.6s)
$ node scripts/secrets-scan.mjs
Secret scan passed: 0 findings.
```
Exit code: `0`.
