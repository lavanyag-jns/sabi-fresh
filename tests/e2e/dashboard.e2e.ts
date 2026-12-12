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
    await expect(promptInput).toBeEnabled();
    const sendBtn = page.getByRole("button", { name: "Send" });
    await expect(sendBtn).toBeDisabled();

    await expect(
      page.getByRole("button", { name: "Auto", pressed: true })
    ).toBeVisible();
    await expect(
      page.getByText(
        "Auto sends easy questions to Gemini and hard ones to DeepSeek."
      )
    ).toBeVisible();

    await page.route("**/api/chat/auto", async (route) => {
      const payload = route.request().postDataJSON() as {
        messages: Array<{ text: string }>;
      };
      const last = payload.messages[payload.messages.length - 1]?.text ?? "";
      const isComplex = /derive|prove/i.test(last);
      if (isComplex) {
        await route.fulfill({
          status: 200,
          headers: {
            "Content-Type": "text/plain; charset=utf-8",
            "X-Sabi-Source-Checked": "false",
            "X-Sabi-Provider": "deepseek",
            "X-Sabi-Route-Tier": "complex",
          },
          body: "# DeepSeek Derivation\n\nDeepSeek derives the __integral__ step by step.",
        });
        return;
      }
      await route.fulfill({
        status: 200,
        headers: {
          "Content-Type": "text/plain; charset=utf-8",
          "X-Sabi-Source-Checked": "false",
          "X-Sabi-Provider": "gemini",
          "X-Sabi-Route-Tier": "easy",
        },
        body: [
          "# Mitosis Overview",
          "",
          "## Key Concept",
          "Mitosis produces __two identical cells__ from one parent cell.",
          "",
          "1. Prophase condenses chromosomes.",
          "2. Metaphase aligns them at the center.",
          "",
          "- Supports tissue growth",
          "- Repairs damaged cells",
        ].join("\n"),
      });
    });

    await promptInput.fill("What is mitosis?");
    await expect(sendBtn).toBeEnabled();
    await sendBtn.click();

    await expect(
      page.getByRole("heading", { level: 2, name: "Mitosis Overview" })
    ).toBeVisible();
    await expect(
      page.getByRole("heading", { level: 3, name: "Key Concept" })
    ).toBeVisible();
    await expect(page.locator("article strong")).toHaveText(
      "two identical cells"
    );
    await expect(page.locator("article ol li")).toHaveCount(2);
    await expect(page.locator("article ul li")).toHaveCount(2);
    const articleText = await page.locator("article").last().innerText();
    expect(articleText).not.toContain("*");
    expect(articleText).not.toContain("\u2014");
    await expect(
      page.getByText("Gemini (Easy)", { exact: true })
    ).toBeVisible();
    await expect(
      page.getByText("Not source-checked", { exact: true })
    ).toBeVisible();
    await expect(
      page.getByRole("link", { name: "Check with sources" })
    ).toBeVisible();
    await expect(page.getByRole("button", { name: "Copy" })).toBeVisible();

    await promptInput.fill("Derive the integral for work done.");
    await sendBtn.click();
    await expect(
      page.getByRole("heading", { level: 2, name: "DeepSeek Derivation" })
    ).toBeVisible();
    await expect(
      page.getByText("DeepSeek (Complex)", { exact: true })
    ).toBeVisible();

    const tinyPng = Buffer.from(
      "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==",
      "base64"
    );
    const fileInput = page.locator("#ocr-file-input");
    await fileInput.setInputFiles({
      name: "page1.png",
      mimeType: "image/png",
      buffer: tinyPng,
    });
    await expect(page.getByText("Selected images (1)")).toBeVisible();
    await fileInput.setInputFiles({
      name: "page2.png",
      mimeType: "image/png",
      buffer: tinyPng,
    });
    await expect(page.getByText("Selected images (2)")).toBeVisible();
    await expect(page.getByText(/page1\.png/)).toBeVisible();
    await expect(page.getByText(/page2\.png/)).toBeVisible();
    await expect(
      page.getByRole("button", { name: "Send images" })
    ).toBeVisible();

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
