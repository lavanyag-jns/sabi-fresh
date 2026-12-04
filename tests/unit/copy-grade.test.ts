import { describe, expect, it } from "vitest";
import { homeContent } from "@/content/home";
import { navContent } from "@/content/nav";
import { footerContent } from "@/content/footer";
import { authContent } from "@/content/auth";
import { dashboardContent } from "@/content/dashboard";
import { emailContent } from "@/content/email";
import { metaContent } from "@/content/meta";
import { marketingContent } from "@/content/marketing";
import { fleschKincaidGrade } from "../helpers/syllables";
import { accessibilityBudgets } from "../budgets";

describe("copy-grade", () => {
  function flattenStrings(
    obj: Record<string, unknown>,
    prefix = ""
  ): Record<string, string> {
    let result: Record<string, string> = {};
    for (const [k, v] of Object.entries(obj)) {
      const fullKey = prefix ? `${prefix}.${k}` : k;
      if (typeof v === "string") {
        result[fullKey] = v;
      } else if (typeof v === "object" && v !== null) {
        result = {
          ...result,
          ...flattenStrings(v as Record<string, unknown>, fullKey),
        };
      }
    }
    return result;
  }

  const allContent: Record<string, string> = {
    ...homeContent,
    ...navContent,
    ...footerContent,
    ...authContent,
    ...dashboardContent,
    ...emailContent,
    ...metaContent,
    ...flattenStrings(marketingContent as Record<string, unknown>),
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
