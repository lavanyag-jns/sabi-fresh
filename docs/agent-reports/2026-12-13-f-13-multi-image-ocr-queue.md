# Report: Multi-Image Additive OCR Queue & Preview List (F-13)

## Task and feature ID
- **Feature ID:** F-13 (PRD §3.2, §3.4 S9, §4.1 Accessibility)
- **Request:** Allow students to select multiple images at once, append additional images without deleting previously selected ones, and display a list of all queued images before hitting Send.

## Files changed
- `next.config.ts` — allowed `blob:` in CSP `img-src` (`img-src 'self' data: blob:`) so in-browser `<canvas>` image shrinking and thumbnail previews work under strict CSP.
- `src/content/dashboard.ts` — added grade <= 8 labels (`ocrQueuedHeading`, `ocrSendAllBtn`, `ocrRemoveBtn`, `ocrClearAllBtn`).
- `src/components/Dashboard/ocrQueue.ts` (new) — client helpers for shrinking batches of images (`shrinkFilesToQueue`) and uploading all queued images sequentially (`uploadQueuedBatch`) with proper `URL.revokeObjectURL` cleanup and partial-quota error handling.
- `src/components/Dashboard/OcrUploader.tsx` — added `multiple` file selection, additive queuing (`append`), thumbnail + filename + shrunk size/width list (`OcrQueueList` / `OcrQueueItem`), per-image **Remove**, **Clear all**, and **Send images** buttons.
- `src/components/Dashboard/DashboardShell.module.css` — added pure B&W list and thumbnail styles (`.ocrList`, `.ocrItem`, `.ocrThumb`, `.ocrItemMeta`, `.ocrFileName`).
- `tests/e2e/dashboard.e2e.ts` — added E2E test verifying that selecting `page1.png` then adding `page2.png` keeps both visible in `Selected images (2)` before clicking `Send images`, with 0 axe violations on Mobile and Desktop Chrome.

## Commands and outputs
`pnpm verify` — **exit 0**:
- `pnpm build`, `pnpm typecheck`, `pnpm lint`, `pnpm format:check`, `pnpm check:pins`: all passed
- `pnpm test`: `23 passed (23)`, `69 passed (69)`
- `pnpm test:e2e`: `29 passed` (1 skipped, 0 failed) across Mobile Chrome and Desktop Chrome
- `pnpm secrets:scan`: `Secret scan passed: 0 findings.`

## Done when checklist
- [x] **Pass** — Students can pick multiple images at once (`multiple` attribute)
- [x] **Pass** — Adding more images appends to the existing list without deleting earlier images (`tests/e2e/dashboard.e2e.ts`)
- [x] **Pass** — All selected images appear in a preview list (thumbnail, file name, shrunk KB & px, Remove, Clear all) before clicking **Send images**
- [x] **Pass** — Full `pnpm verify` exited 0 with 0 axe violations and 0 secret findings
