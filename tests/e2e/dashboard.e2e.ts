import { test, expect } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";

test.describe("Dashboard shell and shared stub", () => {
  test("renders sidebar, empty chat state with 3 examples, disabled composer, and passes axe", async ({
    page,
    isMobile,
  }) => {
    await page.goto("/dashboard");
    await expect(page).toHaveTitle("Dashboard | Sabi");
    await expect(page.locator("h1")).toHaveText(
      "What do you want to study today?"
    );

    if (isMobile) {
      const menuBtn = page.getByRole("button", { name: "Menu" });
      await expect(menuBtn).toBeVisible();
      await menuBtn.click();
    }

    const nav = page.getByRole("navigation", { name: "Dashboard navigation" });
    await expect(nav.getByRole("link", { name: "New chat" })).toBeVisible();
    await expect(nav.getByRole("link", { name: "History" })).toBeVisible();
    await expect(nav.getByRole("link", { name: "Study mode" })).toBeVisible();
    await expect(nav.getByRole("link", { name: "Settings" })).toBeVisible();

    const examples = page.locator("main ul li");
    await expect(examples).toHaveCount(3);

    const promptInput = page.getByLabel("Ask a question");
    await expect(promptInput).toBeDisabled();
    await expect(page.getByRole("button", { name: "Send" })).toBeDisabled();

    const dashboardAxe = await new AxeBuilder({ page }).analyze();
    expect(dashboardAxe.violations).toEqual([]);

    await nav.getByRole("link", { name: "History" }).click();
    await expect(page).toHaveURL(/\/not-built-yet$/);
    await expect(page).toHaveTitle("Coming soon | Sabi");
    await expect(page.locator("h1")).toHaveText("Not built yet");

    const stubAxe = await new AxeBuilder({ page }).analyze();
    expect(stubAxe.violations).toEqual([]);

    await page.getByRole("link", { name: "Back to dashboard" }).click();
    await expect(page).toHaveURL(/\/dashboard$/);

    if (isMobile) {
      await page.getByRole("button", { name: "Menu" }).click();
    }
    const logoutBtn = page.getByRole("button", { name: "Log out" });
    await expect(logoutBtn).toBeVisible();
    await logoutBtn.click();
    await expect(page).toHaveURL(/\/auth$/);
  });
});
