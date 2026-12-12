# Plan: Lecture Note OCR Uploads — Backend, Database & Frontend (F-13, S9)

- **Feature ID:** F-13 (PRD §3.2, §3.4 S9, §4.1 Data budget & Accessibility)
- **Permissions requested (AGENTS.md Layer 4 items 2 & 4 — waiting for Lavanya's approval):**
  1. **Release scope:** F-13 (Document/note upload) is listed in v1.1 (Should) in PRD §3.1. Confirm building it now on the current branch.
  2. **Database schema change (`prisma/schema.prisma`):** Add an `UploadedImage` table (with `imageData Bytes?` for direct PostgreSQL storage now and `storageKey String?` ready for future Cloudflare R2 migration, indexed on `(userId, createdAt)` for rolling 24h quota checks, `onDelete: Cascade`) and push to local PostgreSQL.
- **No new npm packages needed:** Uses native browser Canvas API for client-side image shrinking, existing `@google/genai` multimodal vision (`gemini-3.5-flash-lite`) for OCR extraction, and Prisma `Bytes` for direct PostgreSQL storage.
- **Piece breakdown:**
  - **Piece 1 (Schema + Server OCR Service + `/api/ocr` Route + Unit Tests):**
    - `prisma/schema.prisma` — add `UploadedImage` model + `uploadedImages UploadedImage[]` on `User`.
    - `src/lib/ocr/validation.ts` — shared constants (`ALLOWED_OCR_MIME_TYPES`: `image/png`, `image/webp`, `image/jpeg`; `MAX_OCR_BYTES = 2 * 1024 * 1024`; `MAX_OCR_WIDTH = 2000`; `FREE_DAILY_OCR_LIMIT = 2`; `PAID_DAILY_OCR_LIMIT = 30`) + magic-byte & dimension validation.
    - `src/lib/ocr/service.ts` — rolling 24h quota check using `getSubscriptionState`, direct PostgreSQL `UploadedImage` persistence, and Gemini multimodal OCR extraction (`extractTextFromImage`).
    - `src/app/api/ocr/route.ts` — authenticated, CSRF-protected `GET /api/ocr` (quota + recent uploads metadata) and `POST /api/ocr` (multipart upload, server validation, 24h quota `429`, DB save, OCR extraction).
    - `tests/unit/f-13-ocr.test.ts` — offline mocked OCR + real PostgreSQL tests covering PNG/WEBP/JPG acceptance, invalid type/size/width rejection, 2/24h free cap, 30/24h paid cap, and DB persistence.
  - **Piece 2 (Browser Image Shrinker + Dashboard OCR UI + E2E/Axe Tests):**
    - `src/lib/ocr/shrink-image.ts` — browser-only `<canvas>` shrinker enforcing max width `2000px` and max size `2MB` immediately on file selection.
    - `src/components/Dashboard/OcrUploader.tsx` + `src/content/dashboard.ts` + `src/components/Dashboard/DashboardChat.tsx` — pure B&W upload control showing data estimate, daily quota left, instant shrink, upload to `/api/ocr`, and displaying extracted text.
    - `tests/e2e/dashboard.e2e.ts` — E2E + axe accessibility check for the OCR upload flow.
- **Paid calls needed:** None in tests (OCR model call is mocked in all unit & E2E tests).
