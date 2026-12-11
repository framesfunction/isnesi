import { expect, test } from "@playwright/test";

const MOBILE = { width: 390, height: 844 } as const;

test.describe("mobile navigation", () => {
  test.use({ viewport: MOBILE });

  test("the hamburger opens without JavaScript", async ({ browser }) => {
    const context = await browser.newContext({
      javaScriptEnabled: false,
      viewport: MOBILE,
    });
    const page = await context.newPage();
    await page.goto("/");

    const toggle = page.locator("summary");
    await expect(toggle).toBeVisible();
    await expect(page.locator("#mobile-navigation")).toBeHidden();

    await toggle.click();
    await expect(page.locator("#mobile-navigation")).toBeVisible();
    await expect(
      page.getByRole("navigation", { name: "Mobile" }).getByRole("link").first(),
    ).toBeVisible();

    await toggle.click();
    await expect(page.locator("#mobile-navigation")).toBeHidden();
    await context.close();
  });

  test("choosing a destination closes the menu", async ({ page }) => {
    await page.goto("/");

    const toggle = page.locator("summary");
    await toggle.click();
    const menu = page.getByRole("navigation", { name: "Mobile" });
    await expect(menu).toBeVisible();

    const about = menu.getByRole("link", { name: /about/i });
    await expect(about).toHaveAttribute("href", "/about");
    await about.click();
    await expect(page.locator("#mobile-navigation")).toBeHidden();
  });

  test("desktop shows the navigation bar instead of the hamburger", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1280, height: 900 });
    await page.goto("/");

    await expect(page.getByRole("navigation", { name: "Main" })).toBeVisible();
    await expect(page.locator("summary")).toBeHidden();
  });
});
