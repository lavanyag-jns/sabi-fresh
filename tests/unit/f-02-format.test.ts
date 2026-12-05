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

  it("strips leading fluff, double hyphens, unicode bullets, and deep headings", () => {
    const dirty = [
      "Sure! Here is a summary: # Inflation",
      "#### Key Drivers",
      "Inflation -- rising prices -- reduces **purchasing power**.",
      "\u2022 Higher fuel costs",
      "1) Monetary expansion",
    ].join("\n");

    const cleaned = sanitizeChatText(dirty);
    expect(cleaned).not.toMatch(/^Sure/i);
    expect(cleaned).not.toContain("--");
    expect(cleaned).not.toContain("*");
    expect(cleaned).toContain("### Key Drivers");
    expect(cleaned).toContain("__purchasing power__");
    expect(cleaned).toContain("- Higher fuel costs");
    expect(cleaned).toContain("1. Monetary expansion");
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
