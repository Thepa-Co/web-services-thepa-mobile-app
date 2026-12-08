import { expect, test } from "@playwright/test";

test("affiche les films à l’affiche", async ({ page }) => {
  await page.goto("/");
  await expect(page).toHaveURL(/\/tabs\/films$/);
  await expect(
    page.getByRole("heading", { name: "À l’affiche" }),
  ).toBeVisible();
  await expect(page.locator(".poster-card").first()).toBeVisible();
});
