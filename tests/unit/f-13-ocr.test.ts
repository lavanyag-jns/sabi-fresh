import fs from "node:fs";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const { generateContentMock, getGeminiConfigMock } = vi.hoisted(() => ({
  generateContentMock: vi.fn(),
  getGeminiConfigMock: vi.fn(),
}));

vi.mock("@/lib/ai/gemini", () => ({
  getGeminiConfig: getGeminiConfigMock,
  createGeminiClient: () => ({
    models: { generateContent: generateContentMock },
  }),
}));

import { getDb } from "@/lib/db";
import { setLogSinkForTest } from "@/lib/logger";
import {
  getUserOcrQuota,
  listUserUploadedImages,
  saveAndProcessOcrImage,
} from "@/lib/ocr/service";
import {
  FREE_DAILY_OCR_LIMIT,
  MAX_OCR_BYTES,
  MAX_OCR_WIDTH,
  PAID_DAILY_OCR_LIMIT,
  validateOcrMetadata,
} from "@/lib/ocr/validation";
import { applySubscriptionChange } from "@/lib/payments/subscriptions";

if (fs.existsSync(".env.local")) {
  process.loadEnvFile(".env.local");
}

const PNG_BYTES = new Uint8Array([
  0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0x00, 0x00, 0x00, 0x0d,
]);
const JPG_BYTES = new Uint8Array([
  0xff, 0xd8, 0xff, 0xe0, 0x00, 0x10, 0x4a, 0x46, 0x49, 0x46, 0x00, 0x01,
]);
const WEBP_BYTES = new Uint8Array([
  0x52, 0x49, 0x46, 0x46, 0x24, 0x00, 0x00, 0x00, 0x57, 0x45, 0x42, 0x50,
]);

const createdUserIds: string[] = [];

async function makeUser(tag: string) {
  const user = await getDb().user.create({
    data: {
      contact: `f13-ocr-${tag}-${Date.now()}-${Math.random().toString(36).slice(2)}@uni.ng`,
      contactType: "email",
      isAdultConfirmed: true,
      termsAcceptedAt: new Date(),
    },
  });
  createdUserIds.push(user.id);
  return user;
}

describe("F-13 OCR lecture note uploads, validation, quotas, and DB storage", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    setLogSinkForTest(() => undefined);
    getGeminiConfigMock.mockReturnValue({
      apiKey: "gem-test",
      model: "gemini-3.5-flash-lite",
    });
    generateContentMock.mockResolvedValue({
      text: "Topic 1: Thermodynamics and Entropy",
    });
  });

  afterEach(async () => {
    setLogSinkForTest(null);
    if (createdUserIds.length > 0) {
      await getDb().user.deleteMany({
        where: { id: { in: createdUserIds.splice(0) } },
      });
    }
  });

  it("validates PNG, WEBP, JPG formats, magic bytes, 2MB max size, and 2000px max width", () => {
    expect(
      validateOcrMetadata({
        mimeType: "image/png",
        sizeBytes: PNG_BYTES.length,
        width: 1200,
        height: 900,
        bytes: PNG_BYTES,
      })
    ).toEqual({ ok: true, mimeType: "image/png" });

    expect(
      validateOcrMetadata({
        mimeType: "image/jpeg",
        sizeBytes: JPG_BYTES.length,
        width: MAX_OCR_WIDTH,
        height: 1500,
        bytes: JPG_BYTES,
      })
    ).toEqual({ ok: true, mimeType: "image/jpeg" });

    expect(
      validateOcrMetadata({
        mimeType: "image/webp",
        sizeBytes: WEBP_BYTES.length,
        width: 800,
        height: 600,
        bytes: WEBP_BYTES,
      })
    ).toEqual({ ok: true, mimeType: "image/webp" });

    expect(
      validateOcrMetadata({
        mimeType: "application/pdf",
        sizeBytes: 100,
        width: 800,
        height: 600,
        bytes: PNG_BYTES,
      }).ok
    ).toBe(false);

    expect(
      validateOcrMetadata({
        mimeType: "image/png",
        sizeBytes: MAX_OCR_BYTES + 1,
        width: 800,
        height: 600,
        bytes: PNG_BYTES,
      }).ok
    ).toBe(false);

    expect(
      validateOcrMetadata({
        mimeType: "image/png",
        sizeBytes: PNG_BYTES.length,
        width: MAX_OCR_WIDTH + 1,
        height: 600,
        bytes: PNG_BYTES,
      }).ok
    ).toBe(false);
  });

  it("enforces 2/24h free limit, 30/24h paid limit, and stores image bytes + OCR text in PostgreSQL", async () => {
    const user = await makeUser("quota");
    const now = new Date("2026-12-13T12:00:00.000Z");

    const q0 = await getUserOcrQuota(user.id, now);
    expect(q0).toEqual({
      planId: "free",
      used: 0,
      limit: FREE_DAILY_OCR_LIMIT,
      remaining: 2,
    });

    for (let i = 0; i < 2; i += 1) {
      const res = await saveAndProcessOcrImage({
        userId: user.id,
        fileName: `notes-${i}.png`,
        mimeType: "image/png",
        sizeBytes: PNG_BYTES.length,
        width: 1000,
        height: 800,
        bytes: PNG_BYTES,
        now,
      });
      expect(res.ok).toBe(true);
    }

    const blocked = await saveAndProcessOcrImage({
      userId: user.id,
      fileName: "notes-3.png",
      mimeType: "image/png",
      sizeBytes: PNG_BYTES.length,
      width: 1000,
      height: 800,
      bytes: PNG_BYTES,
      now,
    });
    expect(blocked).toMatchObject({
      ok: false,
      reason: "quota_exceeded",
      quota: { used: 2, limit: 2, remaining: 0 },
    });

    // Upgrade to paid plan -> limit increases to 30/day immediately
    await applySubscriptionChange({
      userId: user.id,
      targetPlanId: "monthly",
      now,
    });
    const paidRes = await saveAndProcessOcrImage({
      userId: user.id,
      fileName: "notes-paid.jpg",
      mimeType: "image/jpeg",
      sizeBytes: JPG_BYTES.length,
      width: 1600,
      height: 1200,
      bytes: JPG_BYTES,
      now,
    });
    expect(paidRes.ok).toBe(true);
    if (paidRes.ok) {
      expect(paidRes.quota).toEqual({
        planId: "monthly",
        used: 3,
        limit: PAID_DAILY_OCR_LIMIT,
        remaining: 27,
      });
      expect(paidRes.image.extractedText).toContain("Thermodynamics");
      const dbRow = await getDb().uploadedImage.findUnique({
        where: { id: paidRes.image.id },
      });
      expect(dbRow?.imageData?.byteLength).toBe(JPG_BYTES.length);
    }

    const list = await listUserUploadedImages(user.id);
    expect(list).toHaveLength(3);
  });
});
