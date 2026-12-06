import { expect, test } from "@playwright/test";

test("navigate between sections and retain the selected piano", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByText("Démo · données simulées")).toBeVisible();

  await page.getByRole("button", { name: "Piano" }).click();
  await expect(page.getByRole("heading", { name: "Pianos", exact: true })).toBeVisible();
  await page.getByRole("button", { name: "Sélectionner" }).first().click();

  await page.getByRole("button", { name: "Commandes" }).click();
  await expect(page.getByText("Salon de concert").last()).toBeVisible();

  await page.reload();
  await page.getByRole("button", { name: "Commandes" }).click();
  await expect(page.getByText("Salon de concert").last()).toBeVisible();

  await page.getByRole("button", { name: "Réglages" }).click();
  await expect(page.getByRole("heading", { name: "Réglages" })).toBeVisible();
});
