import { expect, test } from "@playwright/test";

test("four tabs fit the iPhone 15 app frame without horizontal overflow", async ({ page }) => {
  await page.setViewportSize({ width: 393, height: 852 });
  await page.goto("/");

  const frame = page.locator(".app-frame");
  const content = page.locator(".app-scroll");
  await expect(frame).toHaveCSS("width", "393px");
  await expect(frame).toHaveCSS("height", "852px");

  for (const [tab, heading] of [
    ["Accordage", "Accordage"],
    ["Piano", "Pianos"],
    ["Commandes", "Commandes"],
    ["Réglages", "Réglages"],
  ]) {
    await page.getByRole("button", { name: tab, exact: true }).click();
    await expect(page.getByRole("heading", { name: heading, exact: true })).toBeVisible();
    expect(await content.evaluate((element) => element.scrollWidth <= element.clientWidth)).toBe(true);
  }
});
