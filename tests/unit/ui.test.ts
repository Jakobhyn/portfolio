import { describe, expect, test } from "vitest";
import { sectionIds, ui } from "../../src/content/ui";

/** Alle Pfade mit ihren Werten, z. B. ["legal.imprint.title", "Impressum"]. */
function flatten(value: unknown, prefix = ""): [string, unknown][] {
  if (value && typeof value === "object") {
    return Object.entries(value).flatMap(([k, v]) => flatten(v, prefix ? `${prefix}.${k}` : k));
  }
  return [[prefix, value]];
}

describe("ui texts", () => {
  test("every text exists and is non-empty in both languages", () => {
    for (const locale of ["de", "en"] as const) {
      for (const [path, value] of flatten(ui[locale])) {
        expect(typeof value, path).toBe("string");
        expect((value as string).trim(), path).not.toBe("");
      }
    }
  });

  test("both languages have the same keys and differ in wording", () => {
    const de = flatten(ui.de);
    const en = flatten(ui.en);
    expect(en.map(([p]) => p)).toEqual(de.map(([p]) => p));
    for (const [path, value] of de) {
      const other = en.find(([p]) => p === path)![1];
      expect(other, path).not.toBe(value);
    }
  });

  test("legal placeholders use the locale's marker", () => {
    for (const [, v] of flatten(ui.de.legal)) if ((v as string).startsWith("[")) expect(v).toMatch(/^\[PLATZHALTER: /);
    for (const [, v] of flatten(ui.en.legal)) if ((v as string).startsWith("[")) expect(v).toMatch(/^\[PLACEHOLDER: /);
    expect(flatten(ui.de.legal).filter(([, v]) => String(v).startsWith("["))).toHaveLength(3);
    expect(flatten(ui.en.legal).filter(([, v]) => String(v).startsWith("["))).toHaveLength(3);
  });

  test("section anchors are fixed", () => {
    expect(sectionIds).toEqual({
      timeline: "werdegang",
      workflow: "arbeitsweise",
      role: "rolle",
      skills: "koennen",
      projects: "projekte",
      contact: "kontakt",
    });
  });
});
