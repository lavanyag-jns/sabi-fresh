// PRD §4.1 Privacy: logs hold no message text, phone numbers, or emails.
import { afterEach, describe, expect, it } from "vitest";
import { logInfo, setLogSinkForTest, type LogRecord } from "@/lib/logger";

const CANARY_MESSAGE = "canary message 7f3a";
const CANARY_PHONE = "+234 000 000 0000";
const CANARY_EMAIL = "canary@example.invalid";

describe("PRD §4.1 Privacy: privacy-payload (no PII or message text in logs)", () => {
  afterEach(() => {
    setLogSinkForTest(null);
  });

  it("strips blocked PII/message keys and redacts inline emails and phone numbers", () => {
    const captured: LogRecord[] = [];
    setLogSinkForTest((rec) => captured.push(rec));

    logInfo("payment.reconcile.fix", {
      action: "updated_status",
      paymentId: "flw_123",
      message: CANARY_MESSAGE,
      email: CANARY_EMAIL,
      phone: CANARY_PHONE,
      note: `User ${CANARY_EMAIL} called ${CANARY_PHONE}`,
    });

    expect(captured).toHaveLength(1);
    const serialized = JSON.stringify(captured);
    expect(serialized).not.toContain(CANARY_MESSAGE);
    expect(serialized).not.toContain(CANARY_PHONE);
    expect(serialized).not.toContain(CANARY_EMAIL);
    expect(captured[0].fields.paymentId).toBe("flw_123");
  });
});
