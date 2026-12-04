import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const {
  sendMailMock,
  createTransportMock,
  createTestAccountMock,
  getTestMessageUrlMock,
} = vi.hoisted(() => {
  const sendMail = vi.fn().mockResolvedValue({ messageId: "msg-1" });
  return {
    sendMailMock: sendMail,
    createTransportMock: vi.fn(() => ({ sendMail })),
    createTestAccountMock: vi.fn().mockResolvedValue({
      user: "ethereal-user@ethereal.email",
      pass: "super-secret-ethereal-pass",
      smtp: { host: "smtp.ethereal.email", port: 587, secure: false },
    }),
    getTestMessageUrlMock: vi
      .fn()
      .mockReturnValue("https://ethereal.email/message/test-preview"),
  };
});

vi.mock("nodemailer", () => ({
  default: {
    createTransport: createTransportMock,
    createTestAccount: createTestAccountMock,
    getTestMessageUrl: getTestMessageUrlMock,
  },
}));

import { resetEtherealSessionForTest, sendOtpEmail } from "@/lib/mailer";

describe("F-01 mailer: Ethereal in development, SMTP in production", () => {
  const env = process.env as Record<string, string | undefined>;
  const saved = {
    NODE_ENV: env.NODE_ENV,
    SMTP_HOST: env.SMTP_HOST,
    SMTP_USER: env.SMTP_USER,
    SMTP_PASS: env.SMTP_PASS,
    SMTP_PORT: env.SMTP_PORT,
    SMTP_FROM: env.SMTP_FROM,
  };

  beforeEach(() => {
    vi.clearAllMocks();
    resetEtherealSessionForTest();
  });

  afterEach(() => {
    Object.assign(env, saved);
  });

  it("skips sending in test environment", async () => {
    env.NODE_ENV = "test";
    expect(await sendOtpEmail("student@uni.ng", "123456")).toBe(false);
    expect(createTestAccountMock).not.toHaveBeenCalled();
    expect(createTransportMock).not.toHaveBeenCalled();
  });

  it("uses Ethereal automatically in development and logs only the preview URL", async () => {
    env.NODE_ENV = "development";
    delete env.SMTP_HOST;
    const writeSpy = vi
      .spyOn(process.stdout, "write")
      .mockImplementation(() => true);

    try {
      const ok = await sendOtpEmail("student@uni.ng", "482910");
      expect(ok).toBe(true);
      expect(createTestAccountMock).toHaveBeenCalledTimes(1);
      expect(sendMailMock).toHaveBeenCalledTimes(1);

      const logged = writeSpy.mock.calls.map((c) => String(c[0])).join("");
      expect(logged).toContain("https://ethereal.email/message/test-preview");
      expect(logged).not.toContain("super-secret-ethereal-pass");
      expect(logged).not.toContain("482910");
    } finally {
      writeSpy.mockRestore();
    }
  });

  it("uses configured SMTP in production and never falls back to Ethereal", async () => {
    env.NODE_ENV = "production";
    delete env.SMTP_HOST;
    expect(await sendOtpEmail("student@uni.ng", "123456")).toBe(false);
    expect(createTestAccountMock).not.toHaveBeenCalled();

    env.SMTP_HOST = "smtp-relay.brevo.com";
    env.SMTP_PORT = "587";
    env.SMTP_USER = "brevo-user";
    env.SMTP_PASS = "brevo-key";
    env.SMTP_FROM = "Sabi <no-reply@sabi.app>";

    expect(await sendOtpEmail("student@uni.ng", "654321")).toBe(true);
    expect(createTestAccountMock).not.toHaveBeenCalled();
    expect(createTransportMock).toHaveBeenCalledWith(
      expect.objectContaining({ host: "smtp-relay.brevo.com", port: 587 })
    );
  });
});
