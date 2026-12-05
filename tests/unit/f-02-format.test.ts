import { describe, expect, it } from "vitest";
import { formatPlainCopy, sanitizeChatText } from "@/lib/ai/format";

describe("F-02 chat output sanitizer and plain-copy formatter", () => {
  it("strips all asterisks and em/en dashes while preserving headings, emphasis, and lists", () => {
    const dirty = [
      "# Mitosis",
      "Mitosis — cell division — creates **two identical cells**.",
      "* Prophase",
      "* Metaphase",
      "1. First step",
      "2. Second step",
    ].join("\n");

    const cleaned = sanitizeChatText(dirty);
    expect(cleaned).not.toContain("*");
    expect(cleaned).not.toContain("\u2014");
    expect(cleaned).not.toContain("\u2013");
    expect(cleaned).toContain("# Mitosis");
    expect(cleaned).toContain("__two identical cells__");
    expect(cleaned).toContain("- Prophase");
    expect(cleaned).toContain("1. First step");
  });

  it("produces clean plain text without markup for Copy button", () => {
    const raw =
      "# Mitosis\n\nMitosis creates __two identical cells__.\n\n- Step A";
    const plain = formatPlainCopy(raw);
    expect(plain).toBe(
      "Mitosis\n\nMitosis creates two identical cells.\n\n- Step A"
    );
    expect(plain).not.toContain("#");
    expect(plain).not.toContain("__");
    expect(plain).not.toContain("*");
  });
});
