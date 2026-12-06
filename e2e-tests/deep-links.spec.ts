import { expect, test } from "@playwright/test";

test("open and refresh each app section from its direct URL", async ({ page }) => {
  await page.setViewportSize({ width: 393, height: 852 });

  for (const [path, heading] of [
    ["/accordage", "Accordage"],
    ["/piano", "Pianos"],
    ["/commandes", "Commandes"],
    ["/reglages", "Réglages"],
  ]) {
    await page.goto(path);
    await expect(page.getByRole("heading", { name: heading, exact: true })).toBeVisible();
    await page.reload();
    await expect(page.getByRole("heading", { name: heading, exact: true })).toBeVisible();
  }
});
