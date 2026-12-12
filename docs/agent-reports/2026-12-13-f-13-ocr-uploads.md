# Report: Lecture Note OCR Uploads — Backend, Database & Frontend (F-13)

## Task and feature ID
- **Feature ID:** F-13 (PRD §3.2, §3.4 S9, §4.1 Accessibility & Privacy)
- **Request:** Set up backend, database, and frontend for lecture-note OCR supporting PNG, WEBP, and JPG; shrink images in the browser to max 2MB and max 2000px width; enforce rolling 24h limits (2/day free, 30/day paid); store images directly in PostgreSQL for now (R2-ready).
- **Plan:** `docs/agent-reports/2026-12-12-f-13-ocr-uploads-plan.md`

## Files changed
- `prisma/schema.prisma` — added `UploadedImage` model (`id`, `userId` with `onDelete: Cascade`, `fileName`, `mimeType`, `sizeBytes`, `width`, `height`, `imageData Bytes?` for direct DB storage now, `storageKey String?` for future Cloudflare R2 migration, `extractedText @db.Text`, `status`, `createdAt`, indexed on `(userId, createdAt)`). Synced to PostgreSQL (`prisma generate`, `prisma db push`).
- `src/lib/ocr/validation.ts` (new) — MIME allowlist (`image/png`, `image/webp`, `image/jpeg`), magic-byte header verification, `MAX_OCR_BYTES` (2 MB), `MAX_OCR_WIDTH` (2000px), and plan limits (`FREE_DAILY_OCR_LIMIT = 2`, `PAID_DAILY_OCR_LIMIT = 30`).
- `src/lib/ocr/service.ts` (new) — rolling 24-hour quota enforcement (`getUserOcrQuota`) backed by `Subscription`, Gemini multimodal OCR extraction (`extractTextFromImage`), direct PostgreSQL `Bytes` storage (`saveAndProcessOcrImage`), and recent uploads listing (`listUserUploadedImages`).
- `src/app/api/ocr/route.ts` (new) — session-authenticated, CSRF-protected `GET /api/ocr` (quota + recent uploads metadata) and `POST /api/ocr` (multipart upload, server validation `400`, rolling 24h quota `429`, DB storage + OCR `201`).
- `src/lib/ocr/shrink-image.ts` (new) — browser `<canvas>` image shrinker enforcing max width `2000px` and max size `2MB` immediately upon selection (with iterative quality compression for JPEG/WEBP).
- `src/components/Dashboard/OcrUploader.tsx` (new), `src/components/Dashboard/DashboardChat.tsx`, `src/components/Dashboard/DashboardShell.module.css`, `src/content/dashboard.ts` — pure B&W lecture-note upload control on `/dashboard` showing remaining daily uploads, instant browser shrinking, extracted text preview, and an **Ask Sabi about notes** button.
- `tests/unit/f-13-ocr.test.ts` (new) — tests PNG/WEBP/JPG magic-byte validation, >2MB & >2000px rejection, 2/24h free cap, 30/24h paid cap after upgrade, direct PostgreSQL `imageData` storage, and mocked Gemini OCR extraction.

## Commands and outputs
`pnpm verify` — **exit 0**:
- `pnpm build`: compiled cleanly (`✓ Compiled successfully`), `/api/ocr` generated as a dynamic server route
- `pnpm typecheck`: `tsc6 --noEmit` passed (0 errors)
- `pnpm lint`: `eslint .` passed (0 errors, 0 warnings)
- `pnpm format:check`: `All matched files use Prettier code style!`
- `pnpm check:pins`: `All dependencies in package.json are pinned to exact versions.`
- `pnpm test`: `23 passed (23)`, `69 passed (69)` (including `f-13-ocr.test.ts`, `copy-grade.test.ts`, `no-text-in-code.test.ts`, `privacy-payload.test.ts`, `payment-storage.test.ts`)
- `pnpm test:e2e`: `29 passed` (1 skipped, 0 failed) across Mobile Chrome and Desktop Chrome, with 0 axe violations on `/dashboard`
- `pnpm secrets:scan`: `Secret scan passed: 0 findings.`

## Done when checklist
- [x] **Pass** — Accepts PNG, WEBP, and JPG only (validated by MIME + magic bytes on server and file picker + shrinker on client)
- [x] **Pass** — Instant browser shrinking enforces max width `2000px` and max size `2MB` before upload (`src/lib/ocr/shrink-image.ts`)
- [x] **Pass** — Rolling 24h quota enforces `2/day` for free plan and `30/day` for paid plan (`tests/unit/f-13-ocr.test.ts`)
- [x] **Pass** — Images and extracted text stored directly in PostgreSQL `UploadedImage` table with `storageKey` column ready for future R2 migration (`tests/unit/f-13-ocr.test.ts`)
- [x] **Pass** — Full `pnpm verify` exited 0 with 0 secret findings and 0 axe accessibility violations

## Permissions requested
- Building F-13 (v1.1) and adding `UploadedImage` table to `prisma/schema.prisma` — approved by Lavanya before editing.

## Open questions hit
- None.

## Next piece
- Restart `pnpm dev` so Next.js picks up the updated Prisma client, then test uploading a PNG/WEBP/JPG lecture note on `/dashboard`.
