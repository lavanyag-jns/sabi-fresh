import { test, expect } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";

test.describe("Home page", () => {
  test("header has logo, links, and Get Started CTA", async ({
    page,
    isMobile,
  }) => {
    await page.goto("/");
    const header = page.locator("header");
    await expect(header).toBeVisible();
    await expect(header).toHaveCSS("border-bottom-style", "none");
    await expect(header).toHaveCSS("padding-top", "10px");
    await expect(header).toHaveCSS("padding-bottom", "10px");
    await expect(header.locator("a[href='/login']")).toHaveCount(0);

    if (!isMobile) {
      const desktopNav = page.getByRole("navigation", {
        name: "Main navigation",
      });
      await expect(
        desktopNav.getByRole("button", { name: "Pricing" })
      ).toBeVisible();
      await expect(
        desktopNav.getByRole("button", { name: "Testimonials" })
      ).toBeVisible();
      await expect(
        desktopNav.getByRole("button", { name: "About" })
      ).toBeVisible();
      await expect(
        desktopNav.getByRole("button", { name: "FAQ" })
      ).toBeVisible();
      const cta = page.locator("header a[href='/signup']:visible");
      await expect(cta).toBeVisible();
      await expect(cta).toHaveText("Get Started");
    } else {
      const toggle = page.locator("header button[aria-expanded]");
      await expect(toggle).toBeVisible();
      await expect(async () => {
        await toggle.click({ timeout: 1000 });
        await expect(toggle).toHaveAttribute("aria-expanded", "true", {
          timeout: 1000,
        });
      }).toPass({ timeout: 10000 });
      const mobileNav = page.getByRole("navigation", {
        name: "Mobile navigation",
      });
      await expect(
        mobileNav.getByRole("button", { name: "Pricing" })
      ).toBeVisible();
      await expect(
        mobileNav.getByRole("link", { name: "Get Started" })
      ).toBeVisible();
    }
  });

  test("header nav links change color on hover", async ({ page, isMobile }) => {
    test.skip(isMobile, "Hover interaction applies to pointer devices");
    await page.goto("/");

    const desktopNav = page.getByRole("navigation", {
      name: "Main navigation",
    });
    const labels = ["Pricing", "Testimonials", "About", "FAQ"];

    for (const label of labels) {
      const btn = desktopNav.getByRole("button", { name: label });
      await expect(btn).toHaveCSS("transition-duration", "1s, 1s");
      await expect(btn).toHaveCSS("color", "rgb(0, 0, 0)");
      await expect(btn).toHaveCSS("background-color", "rgb(255, 255, 255)");

      await btn.hover();
      await expect(btn).toHaveCSS("color", "rgb(255, 255, 255)");
      await expect(btn).toHaveCSS("background-color", "rgb(0, 0, 0)");
    }

    const results = await new AxeBuilder({ page }).analyze();
    expect(results.violations).toEqual([]);
  });

  test("hero section fills screen height and has heading", async ({ page }) => {
    await page.goto("/");
    const viewportSize = page.viewportSize();
    expect(viewportSize).not.toBeNull();

    const hero = page.locator("main");
    await expect(hero).toBeVisible();
    const box = await hero.boundingBox();
    expect(box).not.toBeNull();

    if (box && viewportSize) {
      expect(box.height).toBeGreaterThanOrEqual(viewportSize.height);
    }

    const h1 = page.locator("h1");
    await expect(h1).toHaveText("Ask. Research. Check. All in one place.");

    const desc = page.locator("main p");
    await expect(desc.locator("br")).toHaveCount(1);
    await expect(desc).toContainText(
      "Sabi helps students in Nigeria get answers."
    );
    await expect(desc).toContainText("You can check every source.");

    const logoBox = await page.locator("header a[href='/']").boundingBox();
    const h1Box = await h1.boundingBox();
    const ctaBox = await page.locator("main a[href='/signup']").boundingBox();
    expect(logoBox).not.toBeNull();
    expect(h1Box).not.toBeNull();
    expect(ctaBox).not.toBeNull();
    if (logoBox && h1Box && ctaBox) {
      expect(Math.abs(h1Box.x - logoBox.x)).toBeLessThanOrEqual(1);
      expect(Math.abs(ctaBox.x - logoBox.x)).toBeLessThanOrEqual(1);
    }
  });

  test("passes accessibility checks with 0 violations", async ({ page }) => {
    await page.goto("/");
    const results = await new AxeBuilder({ page }).analyze();
    expect(results.violations).toEqual([]);
  });

  test("uses Google Sans font and compact responsive letter-spacing below -0.35px", async ({
    page,
  }) => {
    await page.goto("/");

    const styles = await page.evaluate(() => {
      const bodyStyle = getComputedStyle(document.body);
      const h1 = document.querySelector("h1");
      const h1Style = h1 ? getComputedStyle(h1) : null;
      return {
        fontFamily: bodyStyle.fontFamily,
        bodySpacing: parseFloat(bodyStyle.letterSpacing),
        h1Spacing: h1Style ? parseFloat(h1Style.letterSpacing) : 0,
      };
    });

    expect(styles.fontFamily.toLowerCase()).toContain("google sans");
    expect(styles.bodySpacing).toBeLessThan(-0.35);
    expect(styles.h1Spacing).toBeLessThan(-0.35);
    expect(styles.h1Spacing).toBeLessThanOrEqual(styles.bodySpacing);
  });

  test("head contains dynamic title, SEO, opengraph, favicon, and llms.txt", async ({
    page,
    request,
  }) => {
    await page.goto("/");
    await expect(page).toHaveTitle("Home | Sabi");

    const iconLink = page.locator('link[rel="icon"]');
    await expect(iconLink).toHaveAttribute("href", /icon\.svg/);

    const ogTitle = page.locator('meta[property="og:title"]');
    await expect(ogTitle).toHaveAttribute("content", /Sabi/);

    const ogImage = page.locator('meta[property="og:image"]');
    await expect(ogImage).toHaveAttribute("content", /og-image\.svg/);

    const llmsLink = page.locator(
      'link[rel="alternate"][type="text/markdown"]'
    );
    await expect(llmsLink).toHaveAttribute("href", /llms\.txt/);

    const res = await request.get("/llms.txt");
    expect(res.status()).toBe(200);
    const body = await res.text();
    expect(body).toContain("# Sabi");
  });
});
