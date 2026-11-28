import { test, expect } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";

const pages = [
  { route: "/pricing", title: "Pricing | Sabi", heading: "Pricing Plans" },
  {
    route: "/testimonials",
    title: "Testimonials | Sabi",
    heading: "Student Stories",
  },
  { route: "/about", title: "About | Sabi", heading: "About Sabi" },
  { route: "/faq", title: "FAQ | Sabi", heading: "Frequently Asked Questions" },
];

test.describe("Marketing pages", () => {
  for (const p of pages) {
    test(`renders ${p.route} with dynamic title and heading`, async ({
      page,
    }) => {
      await page.goto(p.route);
      await expect(page).toHaveTitle(p.title);

      const h1 = page.locator("h1");
      await expect(h1).toHaveText(p.heading);
      await expect(page.locator("header")).toBeVisible();
    });

    test(`has navigation links and auth buttons on ${p.route}`, async ({
      page,
      isMobile,
    }) => {
      await page.goto(p.route);

      if (!isMobile) {
        const nav = page.getByRole("navigation", { name: "Main navigation" });
        await expect(nav.locator("a[href='/pricing']")).toBeVisible();
        await expect(nav.locator("a[href='/testimonials']")).toBeVisible();
        await expect(nav.locator("a[href='/about']")).toBeVisible();
        await expect(nav.locator("a[href='/faq']")).toBeVisible();
        await expect(
          page.locator("header a[href='/login']:visible")
        ).toBeVisible();
        await expect(
          page.locator("header a[href='/signup']:visible")
        ).toBeVisible();
      }
    });

    test(`passes accessibility checks on ${p.route}`, async ({ page }) => {
      await page.goto(p.route);
      const results = await new AxeBuilder({ page }).analyze();
      expect(results.violations).toEqual([]);
    });
  }
});
