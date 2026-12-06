import { expect, test } from "@playwright/test";

test("four tabs fit the iPhone 15 app frame without horizontal overflow", async ({ page }) => {
  await page.setViewportSize({ width: 393, height: 852 });
  await page.goto("/");

  const frame = page.locator(".app-frame");
  const content = page.locator(".app-scroll");
  const deltaGauge = page.getByRole("img", { name: /hertz par rapport à la cible|Pas de signal de fréquence/ });
  await expect(deltaGauge).toBeVisible();
  const gauge = page.locator(".delta-gauge");
  await expect(gauge).toHaveCSS("width", "220px");
  await expect(gauge.locator(".delta-gauge-hub, .delta-gauge-hub-ring")).toHaveCount(0);
  await expect(gauge.locator(".delta-gauge-needle line")).toHaveAttribute("x2", "121");
  const readingBox = await gauge.locator(".delta-gauge-reading").boundingBox();
  const needleBox = await gauge.locator(".delta-gauge-needle line").boundingBox();
  expect(readingBox).not.toBeNull();
  expect(needleBox).not.toBeNull();
  expect(needleBox!.y + needleBox!.height).toBeLessThan(readingBox!.y);
  const indicatorCard = page.locator(".glass-card").filter({ has: page.getByRole("heading", { name: "Indicateur d'accordage" }) });
  const gaugeBox = await indicatorCard.locator(".delta-gauge-row").boundingBox();
  const centsBox = await indicatorCard.getByText("¢", { exact: true }).boundingBox();
  expect(gaugeBox).not.toBeNull();
  expect(centsBox).not.toBeNull();
  expect(centsBox!.y).toBeGreaterThan(gaugeBox!.y + gaugeBox!.height);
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
