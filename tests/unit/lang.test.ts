import { describe, expect, test } from "vitest";
import { shouldRedirectToEn } from "../../src/lib/lang";

describe("shouldRedirectToEn", () => {
  test("keeps German browsers on the German page", () => {
    expect(shouldRedirectToEn(["de-DE", "en"], null)).toBe(false);
    expect(shouldRedirectToEn(["de"], null)).toBe(false);
    expect(shouldRedirectToEn(["DE-at"], null)).toBe(false);
  });

  test("sends other browser languages to English", () => {
    expect(shouldRedirectToEn(["en-US"], null)).toBe(true);
    expect(shouldRedirectToEn(["fr-FR", "de"], null)).toBe(true);
  });

  test("a stored choice always wins", () => {
    expect(shouldRedirectToEn(["en-US"], "de")).toBe(false);
    expect(shouldRedirectToEn(["de-DE"], "en")).toBe(true);
  });

  test("ignores unknown stored values", () => {
    expect(shouldRedirectToEn(["en-US"], "fr")).toBe(true);
    expect(shouldRedirectToEn(["de-DE"], "")).toBe(false);
  });

  test("stays German when the browser reports no language", () => {
    expect(shouldRedirectToEn([], null)).toBe(false);
  });
});
