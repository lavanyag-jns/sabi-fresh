import { describe, expect, it } from "vitest";
import { homeContent } from "@/content/home";
import { navContent } from "@/content/nav";
import { metaContent } from "@/content/meta";
import { fleschKincaidGrade } from "../helpers/syllables";
import { accessibilityBudgets } from "../budgets";

describe("copy-grade", () => {
  const allContent: Record<string, string> = {
    ...homeContent,
    ...navContent,
    ...metaContent,
  };

  it("ensures all content strings with >= 8 words meet reading grade limit", () => {
    const longStrings = Object.entries(allContent).filter(([_, val]) => {
      const words = val.trim().split(/\s+/).filter(Boolean);
      return words.length >= 8;
    });

    for (const [key, text] of longStrings) {
      const grade = fleschKincaidGrade(text);
      expect(
        grade,
        `String "${key}" scored grade ${grade.toFixed(2)}, exceeding limit of ${accessibilityBudgets.maxReadingGrade}`
      ).toBeLessThanOrEqual(accessibilityBudgets.maxReadingGrade);
    }
  });
});
