import { test, expect } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";

test.describe("Authentication pages", () => {
  test("login page renders passwordless one-time code form and passes axe", async ({
    page,
  }) => {
    await page.goto("/login");
    await expect(page).toHaveTitle("Login | Sabi");
    await expect(page.locator("h1")).toHaveText("Log in to Sabi");
    await expect(page.locator('input[type="password"]')).toHaveCount(0);

    const contactInput = page.getByLabel("Phone number or email");
    const codeInput = page.getByLabel("One-time code");
    await expect(contactInput).toBeVisible();
    await expect(codeInput).toBeVisible();
    await expect(contactInput).not.toHaveAttribute("placeholder");
    await expect(codeInput).not.toHaveAttribute("placeholder");

    await contactInput.focus();
    await expect(contactInput).toHaveCSS("outline-style", "solid");
    await expect(contactInput).toHaveCSS("outline-width", "2px");
    await expect(contactInput).toHaveCSS("outline-offset", "2px");
    await expect(contactInput).toHaveCSS("border-top-width", "1px");
    await expect(contactInput).toHaveCSS("box-shadow", "none");

    await page.getByRole("button", { name: "Send code" }).click();
    await expect(page.getByRole("status")).toContainText("Code sent.");
    await expect(
      page.getByRole("button", { name: "Resend code" })
    ).toBeVisible();

    const results = await new AxeBuilder({ page }).analyze();
    expect(results.violations).toEqual([]);
  });

  test("signup page renders 18+ and Terms checkboxes and passes axe", async ({
    page,
  }) => {
    await page.goto("/signup");
    await expect(page).toHaveTitle("Sign up | Sabi");
    await expect(page.locator("h1")).toHaveText("Create your Sabi account");
    await expect(
      page.getByText("Use your phone or email. No password is needed.")
    ).toHaveCount(0);
    await expect(page.locator('input[type="password"]')).toHaveCount(0);

    const contactInput = page.getByLabel("Phone number or email");
    const codeInput = page.getByLabel("One-time code");
    await expect(contactInput).toBeVisible();
    await expect(codeInput).toBeVisible();
    await expect(contactInput).not.toHaveAttribute("placeholder");
    await expect(codeInput).not.toHaveAttribute("placeholder");

    await contactInput.focus();
    await expect(contactInput).toHaveCSS("outline-style", "solid");
    await expect(contactInput).toHaveCSS("outline-width", "2px");
    await expect(contactInput).toHaveCSS("outline-offset", "2px");
    await expect(contactInput).toHaveCSS("border-top-width", "1px");
    await expect(contactInput).toHaveCSS("box-shadow", "none");
    await expect(page.getByLabel("I am 18 or older")).toBeVisible();
    await expect(
      page.getByLabel("I accept the Terms and Privacy Notice")
    ).toBeVisible();

    const results = await new AxeBuilder({ page }).analyze();
    expect(results.violations).toEqual([]);
  });

  test("navigation between home, signup, and login works", async ({
    page,
    isMobile,
  }) => {
    await page.goto("/");
    if (!isMobile) {
      await page.locator("header a[href='/signup']:visible").click();
    } else {
      await page.locator("main a[href='/signup']").click();
    }
    await expect(page).toHaveURL(/\/signup$/);
    await expect(page).toHaveTitle("Sign up | Sabi");

    await page.getByRole("link", { name: "Log in" }).click();
    await expect(page).toHaveURL(/\/login$/);
    await expect(page).toHaveTitle("Login | Sabi");

    await page.locator("header a[href='/']").click();
    await expect(page).toHaveURL(/\/$/);
  });
});
