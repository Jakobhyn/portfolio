import { expect, test } from "@playwright/test";

test.describe("automatische Spracherkennung", () => {
  test.describe("englischer Browser", () => {
    test.use({ locale: "en-US" });

    test("landet beim ersten Besuch auf /en/", async ({ page }) => {
      await page.goto("/");
      await expect(page).toHaveURL(/\/en\/$/);
      await expect(page.locator("html")).toHaveAttribute("lang", "en");
    });

    test("bleibt mit gespeicherter Wahl 'de' auf /", async ({ page }) => {
      await page.addInitScript(() => localStorage.setItem("lang", "de"));
      await page.goto("/");
      await expect(page.locator("h1")).toContainText("Ich baue Wirkung");
      expect(new URL(page.url()).pathname).toBe("/");
    });

    test("Wechsel per Umschalter auf Deutsch bleibt bestehen", async ({ page }) => {
      await page.goto("/");
      await expect(page).toHaveURL(/\/en\/$/);
      await page.getByRole("link", { name: "Deutsche Version" }).click();
      await expect(page.locator("html")).toHaveAttribute("lang", "de");
      await page.reload();
      expect(new URL(page.url()).pathname).toBe("/");
    });

    test("leitet Unterseiten nicht um", async ({ page }) => {
      await page.goto("/impressum/");
      expect(new URL(page.url()).pathname).toBe("/impressum/");
      await expect(page.locator("html")).toHaveAttribute("lang", "de");
    });
  });

  test.describe("deutscher Browser", () => {
    test.use({ locale: "de-DE" });

    test("bleibt auf /", async ({ page }) => {
      await page.goto("/");
      await expect(page.locator("html")).toHaveAttribute("lang", "de");
      expect(new URL(page.url()).pathname).toBe("/");
    });

    test("ruft /en/ direkt auf, ohne umgeleitet zu werden", async ({ page }) => {
      await page.goto("/en/");
      await expect(page.locator("html")).toHaveAttribute("lang", "en");
      expect(new URL(page.url()).pathname).toBe("/en/");
    });

    test("Umschalter führt nach /en/ und zurück", async ({ page }) => {
      await page.goto("/");
      await page.getByRole("link", { name: "English version" }).click();
      await expect(page).toHaveURL(/\/en\/$/);
      await expect(page.locator("html")).toHaveAttribute("lang", "en");
      await page.getByRole("link", { name: "Deutsche Version" }).click();
      await expect(page.locator("html")).toHaveAttribute("lang", "de");
    });
  });

  test.describe("ohne JavaScript", () => {
    test.use({ locale: "en-US", javaScriptEnabled: false });

    test("bleibt deutsch", async ({ page }) => {
      await page.goto("/");
      await expect(page.locator("html")).toHaveAttribute("lang", "de");
      await expect(page.locator("h1")).toContainText("Ich baue Wirkung");
    });
  });
});
