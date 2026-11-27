import { describe, expect, it } from "vitest";
import fs from "node:fs";
import {
  accessibilityBudgets,
  responsivenessBudgets,
  dataBudgets,
} from "../budgets";

describe("budgets-match-prd", () => {
  const prdText = fs.readFileSync("docs/PRD.md", "utf8");

  function getPrdRow(rowName: string): string {
    const lines = prdText.split("\n");
    const row = lines.find(
      (line) => line.includes(`| ${rowName}`) || line.includes(`| ${rowName} `)
    );
    if (!row) {
      throw new Error(`Row "${rowName}" not found in docs/PRD.md table.`);
    }
    return row;
  }

  it("matches accessibility row in PRD §4.1", () => {
    const row = getPrdRow("Accessibility");
    expect(row).toContain(accessibilityBudgets.minContrastRatio.toString());
    expect(row).toContain(accessibilityBudgets.maxReadingGrade.toString());
    expect(row).toContain(accessibilityBudgets.maxZoomPercentage.toString());
    expect(row).toContain(accessibilityBudgets.allowedViolations.toString());
    expect(row).toContain(accessibilityBudgets.minWidthPx.toString());
    expect(row).toContain(accessibilityBudgets.maxWidthPx.toString());
  });

  it("matches responsiveness row in PRD §4.1", () => {
    const row = getPrdRow("Responsiveness");
    expect(row).toContain(responsivenessBudgets.minWidthPx.toString());
    expect(row).toContain(responsivenessBudgets.maxWidthPx.toString());
    expect(row).toContain(responsivenessBudgets.deviceMemoryGb.toString());
  });

  it("matches data budget row in PRD §4.1", () => {
    const row = getPrdRow("Data budget");
    expect(row).toContain(`${dataBudgets.firstPageLoadMaxMb} MB`);
    expect(row).toContain(`${dataBudgets.chatAnswerMaxKb} KB`);
    expect(row).toContain(`${dataBudgets.researchAnswerMaxKb} KB`);
  });
});
