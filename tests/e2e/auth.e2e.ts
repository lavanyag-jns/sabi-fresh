import { test, expect } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";

test.describe("Single authentication page", () => {
  test("renders signup and login forms conditionally on /auth with dynamic titles and axe", async ({
    page,
  }) => {
    await page.goto("/auth");
    await expect(page).toHaveURL(/\/auth$/);
    await expect(page).toHaveTitle("Sign up | Sabi");
    await expect(page.locator("h1")).toHaveText("Create your Sabi account");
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

    const signupAxe = await new AxeBuilder({ page }).analyze();
    expect(signupAxe.violations).toEqual([]);

    await page.getByRole("tab", { name: "Log in" }).click();
    await expect(page).toHaveURL(/\/auth$/);
    await expect(page).toHaveTitle("Login | Sabi");
    await expect(page.locator("h1")).toHaveText("Log in to Sabi");
    await expect(page.getByLabel("I am 18 or older")).toHaveCount(0);

    await page.getByRole("button", { name: "Send code" }).click();
    await expect(page.getByRole("status")).toContainText("Code sent.");
    await expect(
      page.getByRole("button", { name: "Resend code" })
    ).toBeVisible();

    const loginAxe = await new AxeBuilder({ page }).analyze();
    expect(loginAxe.violations).toEqual([]);

    await page.getByRole("tab", { name: "Sign up" }).click();
    await expect(page).toHaveURL(/\/auth$/);
    await expect(page).toHaveTitle("Sign up | Sabi");
  });

  test("navigation between home and /auth works", async ({
    page,
    isMobile,
  }) => {
    await page.goto("/");
    if (!isMobile) {
      await page.locator("header a[href='/auth']:visible").click();
    } else {
      await page.locator("main a[href='/auth']").first().click();
    }
    await expect(page).toHaveURL(/\/auth$/);
    await expect(page).toHaveTitle("Sign up | Sabi");

    await page.locator("header a[href='/']").click();
    await expect(page).toHaveURL(/\/$/);
  });
});
