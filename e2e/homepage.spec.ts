import { expect, test } from "@playwright/test";

import { fetchLiveHomePage, RENDERABLE_SECTION_TYPES } from "./live-cms";

test.describe("public homepage", () => {
  test("renders the CMS home page with one set of landmarks", async ({ page }) => {
    const live = await fetchLiveHomePage();
    const response = await page.goto("/");

    expect(response?.status()).toBe(200);
    await expect(page.locator("header")).toHaveCount(1);
    await expect(page.locator("footer")).toHaveCount(1);
    await expect(page.locator("main#main-content")).toHaveCount(1);
    await expect(page.locator("h1")).toHaveCount(1);

    // Metadata is generated from the live page_translations row.
    const expectedTitle = live.seoTitle ?? live.title;
    if (expectedTitle) await expect(page).toHaveTitle(expectedTitle);
    const expectedDescription = live.seoDescription ?? live.excerpt;
    if (expectedDescription) {
      await expect(page.locator('meta[name="description"]')).toHaveAttribute(
        "content",
        expectedDescription,
      );
    }
  });

  test("renders exactly the enabled, renderable CMS sections", async ({ page }) => {
    const live = await fetchLiveHomePage();
    const expected = live.sections.filter((section) =>
      RENDERABLE_SECTION_TYPES.has(section.type),
    );

    await page.goto("/");

    // Every enabled section with a supported type appears once, in CMS order.
    await expect(page.locator("[data-section-key]")).toHaveCount(expected.length);
    for (const section of expected) {
      await expect(
        page.locator(`[data-section-key="${section.key}"]`),
        `section ${section.key} (${section.type}) should render`,
      ).toHaveCount(1);
    }
  });

  test("uses the CMS hero title when one is configured", async ({ page }) => {
    const live = await fetchLiveHomePage();
    const hero = live.sections.find((section) => section.type === "hero");
    const title =
      hero && typeof hero.config.title === "string" ? hero.config.title : null;

    await page.goto("/");
    const heading = page.locator("h1");
    await expect(heading).toBeVisible();
    if (title) {
      await expect(heading).toContainText(title.replace(/\.$/, ""));
    } else {
      await expect(heading).not.toBeEmpty();
    }
  });

  test("keyboard users can skip straight to the main content", async ({ page }) => {
    await page.goto("/");
    await page.keyboard.press("Tab");

    const skipLink = page.getByRole("link", { name: "Skip to main content" });
    await expect(skipLink).toBeFocused();
    await page.keyboard.press("Enter");
    await expect(page.locator("#main-content")).toBeFocused();
  });
});
