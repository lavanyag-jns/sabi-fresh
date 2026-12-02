import { test, expect } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";

const views = [
  { name: "Pricing", title: "Pricing | Sabi", heading: "Pricing Plans" },
  {
    name: "Testimonials",
    title: "Testimonials | Sabi",
    heading: "Student Stories",
  },
  { name: "About", title: "About | Sabi", heading: "About Sabi" },
  { name: "FAQ", title: "FAQ | Sabi", heading: "Frequently Asked Questions" },
];

test.describe("Single-page marketing views on root URL", () => {
  test("switches views conditionally on root URL with dynamic titles", async ({
    page,
    isMobile,
  }) => {
    await page.goto("/");
    await expect(page).toHaveTitle("Home | Sabi");
    expect(page.url()).toMatch(/\/$/);

    for (const v of views) {
      if (!isMobile) {
        const desktopNav = page.getByRole("navigation", {
          name: "Main navigation",
        });
        const navBtn = desktopNav.getByRole("button", { name: v.name });
        await navBtn.click();
        await page.mouse.move(0, 0);
        await expect(navBtn).toHaveAttribute("aria-current", "page");
        await expect(navBtn).toHaveCSS("background-color", "rgb(0, 0, 0)");
        await expect(navBtn).toHaveCSS("color", "rgb(255, 255, 255)");
        await expect(navBtn).toHaveCSS("text-decoration-line", "none");
      } else {
        const toggle = page.locator("header button[aria-expanded]");
        await toggle.click();
        const mobileNav = page.getByRole("navigation", {
          name: "Mobile navigation",
        });
        await mobileNav.getByRole("button", { name: v.name }).click();
      }

      // Verify URL strictly remains root /
      expect(page.url()).toMatch(/\/$/);

      // Verify dynamic title in head
      await expect(page).toHaveTitle(v.title);

      // Verify heading
      await expect(page.locator("h1")).toHaveText(v.heading);

      // Verify accessibility on this view
      const results = await new AxeBuilder({ page }).analyze();
      expect(results.violations).toEqual([]);

      // Click "Back to home" button
      await page.getByRole("button", { name: "Back to home" }).click();
      expect(page.url()).toMatch(/\/$/);
      await expect(page).toHaveTitle("Home | Sabi");
      await expect(page.locator("h1")).toHaveText(
        "Ask. Research. Check. All in one place."
      );
    }
  });

  test("clicking logo returns to home view and restores title", async ({
    page,
  }) => {
    await page.goto("/");
    const desktopNav = page.getByRole("navigation", {
      name: "Main navigation",
    });
    if (await desktopNav.isVisible()) {
      await desktopNav.getByRole("button", { name: "Pricing" }).click();
      await expect(page).toHaveTitle("Pricing | Sabi");

      // Click logo
      await page.locator("header a[href='/']").click();
      await expect(page).toHaveTitle("Home | Sabi");
      expect(page.url()).toMatch(/\/$/);
    }
  });

  test("footer links render legal policy views conditionally on root URL", async ({
    page,
  }) => {
    const policyViews = [
      {
        name: "Privacy Policy",
        title: "Privacy Policy | Sabi",
        heading: "Privacy Policy",
      },
      {
        name: "Terms & Services",
        title: "Terms & Services | Sabi",
        heading: "Terms & Services",
      },
      {
        name: "Refund Policy",
        title: "Refund Policy | Sabi",
        heading: "Refund Policy",
      },
    ];

    await page.goto("/");
    const footerNav = page.getByRole("navigation", {
      name: "Footer navigation",
    });
    await expect(footerNav).toBeVisible();

    for (const p of policyViews) {
      const btn = footerNav.getByRole("button", { name: p.name });
      await expect(async () => {
        await btn.click({ timeout: 1000 });
        await expect(page).toHaveTitle(p.title, { timeout: 1000 });
      }).toPass({ timeout: 10000 });
      await page.mouse.move(0, 0);

      expect(page.url()).toMatch(/\/$/);
      await expect(page.locator("h1")).toHaveText(p.heading);
      await expect(btn).toHaveAttribute("aria-current", "page");
      await expect(btn).toHaveCSS("background-color", "rgba(0, 0, 0, 0)");
      await expect(btn).toHaveCSS("color", "rgb(0, 0, 0)");
      await expect(btn).toHaveCSS("text-decoration-line", "underline");
      await expect(btn).toHaveCSS("text-decoration-color", "rgb(0, 0, 0)");

      const results = await new AxeBuilder({ page }).analyze();
      expect(results.violations).toEqual([]);
    }
  });
});
