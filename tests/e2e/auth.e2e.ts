import { test, expect } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";

test.describe("Single authentication page", () => {
  test("renders signup and login forms conditionally on /auth with dynamic titles and axe", async ({
    page,
  }, testInfo) => {
    await page.goto("/auth");
    await expect(page).toHaveURL(/\/auth$/);
    await expect(page).toHaveTitle("Sign up | Sabi");
    await expect(page.locator("h1")).toHaveText("Create your Sabi account");
    await expect(page.locator('input[type="password"]')).toHaveCount(0);

    const contactInput = page.getByLabel("Phone number or email");
    const codeInput = page.getByLabel("One-time code");
    await expect(contactInput).toBeVisible();
    await expect(contactInput).toBeFocused();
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

    const signupSubmit = page.getByRole("button", { name: "Sign up" });
    await expect(signupSubmit).toBeDisabled();
    await contactInput.fill("student@school");
    await expect(page.getByText("Enter a valid email address")).toBeVisible();
    await expect(contactInput).toHaveAttribute("aria-invalid", "true");
    await contactInput.fill("  student@school.edu.ng  ");
    await codeInput.focus();
    await expect(contactInput).toHaveValue("student@school.edu.ng");
    await expect(page.getByText("Enter a valid email address")).toHaveCount(0);
    await expect(contactInput).not.toHaveAttribute("aria-invalid");
    await codeInput.fill("  123456  ");
    await codeInput.blur();
    await expect(codeInput).toHaveValue("123456");
    await expect(signupSubmit).toBeDisabled();
    await page.getByLabel("I am 18 or older").check();
    await page.getByLabel("I accept the Terms and Privacy Notice").check();
    await expect(signupSubmit).toBeEnabled();

    const signupTab = page.getByRole("tab", { name: "Sign up" });
    const loginTab = page.getByRole("tab", { name: "Log in" });
    const tabpanel = page.getByRole("tabpanel");
    const statusRegion = page.getByRole("status");

    await expect(signupTab).toHaveAttribute("tabindex", "0");
    await expect(loginTab).toHaveAttribute("tabindex", "-1");
    await expect(signupTab).toHaveAttribute("aria-controls", "auth-tabpanel");
    await expect(tabpanel).toHaveAttribute(
      "aria-labelledby",
      "auth-tab-signup"
    );
    await expect(
      page.getByRole("form", { name: "Create your Sabi account" })
    ).toBeVisible();
    await expect(statusRegion).toBeAttached();

    const signupAxe = await new AxeBuilder({ page }).analyze();
    expect(signupAxe.violations).toEqual([]);

    await signupTab.focus();
    await page.keyboard.press("ArrowRight");
    await expect(page).toHaveURL(/\/auth$/);
    await expect(page).toHaveTitle("Login | Sabi");
    await expect(page.locator("h1")).toHaveText("Log in to Sabi");
    await expect(loginTab).toHaveAttribute("tabindex", "0");
    await expect(signupTab).toHaveAttribute("tabindex", "-1");
    await expect(tabpanel).toHaveAttribute("aria-labelledby", "auth-tab-login");
    await expect(page.getByLabel("Phone number or email")).toBeFocused();
    await expect(page.getByLabel("I am 18 or older")).toHaveCount(0);

    const slug = testInfo.project.name.toLowerCase().replace(/\s+/g, "-");
    const uniqueRawEmail = `E2E-${slug}-${Date.now()}@Example.INVALID`;
    const loginContact = page.getByLabel("Phone number or email");
    await loginContact.fill(uniqueRawEmail);
    const loginSubmit = page.getByRole("button", { name: "Log in" });
    await expect(loginSubmit).toBeDisabled();
    await page.getByLabel("One-time code").fill("654321");
    await expect(loginSubmit).toBeEnabled();
    await page.route("**/api/auth/send-code", async (route) => {
      const body = route.request().postDataJSON() as {
        contact?: string;
        purpose?: string;
      };
      expect(body.contact).toBe(uniqueRawEmail.toLowerCase());
      expect(body.purpose).toBe("login");
      await route.fulfill({
        status: 200,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ok: true,
          message: "Code sent.",
          expiresInSeconds: 120,
        }),
      });
    });

    await page.getByRole("button", { name: "Send code" }).click();
    await expect(loginContact).toHaveValue(uniqueRawEmail.toLowerCase());
    await expect(statusRegion).toContainText("Code sent.");
    await expect(statusRegion).not.toContainText("Local dev code:");
    await expect(page.getByText(/Code expires in (2:00|1:5\d)/)).toBeVisible();
    await expect(
      page.getByRole("button", { name: "Resend code" })
    ).toBeVisible();

    const loginAxe = await new AxeBuilder({ page }).analyze();
    expect(loginAxe.violations).toEqual([]);

    await signupTab.click();
    await expect(page).toHaveURL(/\/auth$/);
    await expect(page).toHaveTitle("Sign up | Sabi");
    await expect(page.getByLabel("Phone number or email")).toBeFocused();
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

  test("shows countdown and disables button on HTTP 429 then re-enables automatically", async ({
    page,
  }) => {
    await page.route("**/api/auth/send-code", async (route) => {
      await route.fulfill({
        status: 429,
        headers: {
          "Content-Type": "application/json",
          "Retry-After": "2",
        },
        body: JSON.stringify({
          error: "Too many requests. Please wait and try again.",
        }),
      });
    });

    await page.goto("/auth");
    await page
      .getByLabel("Phone number or email")
      .fill("cooldown-e2e@example.invalid");
    const sendBtn = page.getByRole("button", { name: "Send code" });
    await sendBtn.click();

    const statusRegion = page.getByRole("status");
    await expect(statusRegion).toContainText("Try again in");
    await expect(sendBtn).toBeDisabled();
    await expect(sendBtn).toBeEnabled({ timeout: 5000 });
  });

  test("redirects to /dashboard after successful login", async ({ page }) => {
    await page.route("**/api/auth/login", async (route) => {
      await route.fulfill({
        status: 200,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          user: {
            id: "u1",
            contact: "student@example.invalid",
            contactType: "email",
          },
        }),
      });
    });

    await page.goto("/auth");
    await page.getByRole("tab", { name: "Log in" }).click();
    await page
      .getByLabel("Phone number or email")
      .fill("student@example.invalid");
    await page.getByLabel("One-time code").fill("123456");
    await page.getByRole("button", { name: "Log in" }).click();

    await expect(page).toHaveURL(/\/dashboard$/);
    await expect(page).toHaveTitle("Dashboard | Sabi");
  });
});
