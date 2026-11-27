// PRD §4.1 Accessibility
export const accessibilityBudgets = {
  minContrastRatio: 4.5, // PRD §4.1 Accessibility
  maxReadingGrade: 8, // PRD §4.1 Accessibility
  maxZoomPercentage: 200, // PRD §4.1 Accessibility
  allowedViolations: 0, // PRD §4.1 Accessibility
  minWidthPx: 360, // PRD §4.1 Accessibility
  maxWidthPx: 1920, // PRD §4.1 Accessibility
};

// PRD §4.1 Responsiveness
export const responsivenessBudgets = {
  minWidthPx: 360, // PRD §4.1 Responsiveness
  maxWidthPx: 1920, // PRD §4.1 Responsiveness
  deviceMemoryGb: 2, // PRD §4.1 Responsiveness
};

// PRD §4.1 Data budget
export const dataBudgets = {
  firstPageLoadMaxMb: 1, // PRD §4.1 Data budget
  chatAnswerMaxKb: 50, // PRD §4.1 Data budget
  researchAnswerMaxKb: 150, // PRD §4.1 Data budget
};
