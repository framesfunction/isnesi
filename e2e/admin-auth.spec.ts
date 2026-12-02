import { expect, test } from "@playwright/test";

test.describe("admin authentication gate", () => {
  for (const path of ["/admin", "/admin/homepage", "/admin/pages", "/admin/settings"]) {
    test(`anonymous visitor is redirected from ${path} to sign in`, async ({ page }) => {
      await page.goto(path);
      await expect(page).toHaveURL(/\/login\?next=/);
      await expect(page.getByRole("heading", { name: "Sign in to ISNESI" })).toBeVisible();
      expect(new URL(page.url()).searchParams.get("next")).toBe(path);
    });
  }

  test("the sign-in page is reachable and offers a login form", async ({ page }) => {
    const response = await page.goto("/login");
    expect(response?.status()).toBe(200);
    await expect(page.getByRole("heading", { name: "Sign in to ISNESI" })).toBeVisible();
    await expect(page.getByLabel("Work email")).toBeVisible();
    await expect(page.getByLabel("Password")).toBeVisible();
  });
});
