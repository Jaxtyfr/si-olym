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
    const background = await page.locator(".app-bg").evaluate((element) => {
      const style = getComputedStyle(element);
      return { position: style.position, inset: style.inset, zIndex: style.zIndex, image: style.backgroundImage };
    });
    expect(background.position).toBe("fixed");
    expect(background.inset).toBe("0px");
    expect(background.zIndex).toBe("-1");
    expect(background.image).toContain("radial-gradient");
    await expect(page.locator(".app-bg")).toHaveCount(1);
  }

  await page.getByRole("button", { name: "Commandes", exact: true }).click();
  const stretchSwitch = page.getByRole("switch", { name: "Correction d'étalement" });
  await expect(stretchSwitch).toHaveAttribute("aria-checked", "true");
  await expect(stretchSwitch).toHaveCSS("width", "56px");
  await expect(stretchSwitch).toHaveCSS("height", "32px");
  expect(await page.locator(".app-switch-line").first().evaluate((element) => element.getBoundingClientRect().height >= 44)).toBe(true);
  await page.getByText("Compense l'inharmonicité").click();
  await expect(stretchSwitch).toHaveAttribute("aria-checked", "false");

  const inharmonicSwitch = page.getByRole("switch", { name: "Correction inharmonique" });
  await expect(inharmonicSwitch).toHaveAttribute("aria-checked", "false");
  await page.getByText("Ajuste les partiels supérieurs").click();
  await expect(inharmonicSwitch).toHaveAttribute("aria-checked", "true");

  const summaryRows = page.locator(".launch-summary-row");
  await expect(summaryRows).toHaveCount(2);
  await expect(summaryRows.first()).toHaveCSS("min-height", "56px");
  await expect(summaryRows.first()).toHaveCSS("padding", "14px 18px");
  await expect(summaryRows.first().locator(".launch-summary-label")).toHaveCSS("white-space", "nowrap");
  await expect(summaryRows.first().locator(".launch-summary-value")).toHaveCSS("text-align", "right");

  const tuningOptions = page.locator(".tuning-option");
  await expect(tuningOptions).toHaveCount(3);
  for (let index = 0; index < 3; index += 1) {
    await expect(tuningOptions.nth(index)).toHaveCSS("padding", "18px");
    const optionBox = await tuningOptions.nth(index).boundingBox();
    expect(optionBox).not.toBeNull();
    expect(optionBox!.x + optionBox!.width).toBeLessThanOrEqual(393);
  }
  await expect(tuningOptions.nth(1).locator(".tuning-option-copy > :first-child")).toHaveCSS("white-space", "nowrap");
  await expect(tuningOptions.nth(1).locator(".tuning-frequency-input")).toHaveCSS("width", "100px");
  await expect(tuningOptions.nth(1).locator(".tuning-frequency-input")).toHaveCSS("height", "48px");
  await expect(tuningOptions.nth(1).getByRole("radio", { name: "Personnalisé" })).toHaveCSS("appearance", "none");
});
