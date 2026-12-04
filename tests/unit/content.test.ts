import { describe, expect, test } from "vitest";
import { getContent, projectLayout, socialLinks } from "../../src/content/select";
import { content } from "../../src/content/content";
import type { Locale, Profile } from "../../src/content/types";

/** Erwartung unabhängig von select.ts: jedes {de, en}-Paar wird zur Sprache. */
function pickLocale(value: unknown, locale: Locale): unknown {
  if (Array.isArray(value)) return value.map((v) => pickLocale(v, locale));
  if (value && typeof value === "object") {
    const keys = Object.keys(value);
    if (keys.length === 2 && keys.includes("de") && keys.includes("en")) {
      return (value as Record<Locale, string>)[locale];
    }
    return Object.fromEntries(Object.entries(value).map(([k, v]) => [k, pickLocale(v, locale)]));
  }
  return value;
}

const base: Profile = {
  name: "Test Person",
  location: { de: "Köln", en: "Cologne" },
  email: "test@example.com",
  linkedin: "https://www.linkedin.com/in/test",
  github: "https://github.com/test",
};

describe("projectLayout", () => {
  test("projectLayout switches at 3", () => {
    expect(projectLayout(2)).toBe("stack");
    expect(projectLayout(3)).toBe("gallery");
  });

  test("few projects stack, many become a gallery", () => {
    expect(projectLayout(0)).toBe("stack");
    expect(projectLayout(1)).toBe("stack");
    expect(projectLayout(10)).toBe("gallery");
  });
});

describe("socialLinks", () => {
  test("socialLinks skips empty instagram", () => {
    const links = socialLinks({ ...base, instagram: "" });
    expect(links.map((l) => l.label)).toEqual(["LinkedIn", "GitHub"]);
  });

  test("skips missing instagram", () => {
    expect(socialLinks(base).map((l) => l.label)).toEqual(["LinkedIn", "GitHub"]);
  });

  test("skips whitespace-only fields", () => {
    const links = socialLinks({ ...base, linkedin: "  ", instagram: " " });
    expect(links.map((l) => l.label)).toEqual(["GitHub"]);
  });

  test("includes instagram when set, with the given hrefs", () => {
    const links = socialLinks({ ...base, instagram: "https://instagram.com/test" });
    expect(links).toEqual([
      { label: "LinkedIn", href: "https://www.linkedin.com/in/test" },
      { label: "GitHub", href: "https://github.com/test" },
      { label: "Instagram", href: "https://instagram.com/test" },
    ]);
  });
});

describe("getContent", () => {
  test("de and en content have same shape", () => {
    const de = getContent("de"),
      en = getContent("en");
    expect(de.workflow.length).toBe(5);
    expect(en.workflow.length).toBe(de.workflow.length);
    expect(en.projects.map((p) => p.slug)).toEqual(["giftwise", "lumen"]);
  });

  test("no forbidden internal terms", () => {
    const all = JSON.stringify([getContent("de"), getContent("en")]);
    for (const w of ["SITA", "Speedy", "OJR", "Scaler", "EEM"]) expect(all).not.toContain(w);
  });

  test("resolves texts into the requested locale", () => {
    const de = getContent("de"),
      en = getContent("en");
    expect(de.headline).toMatchObject({ line1: "Ich baue Wirkung.", line2: "Nicht nur Wünsche." });
    expect(en.headline).toMatchObject({ line1: "I build impact.", line2: "Not just wishes." });
    expect(de.workflow.map((s) => s.label)).toEqual([
      "Anfrage",
      "Verstehen",
      "Erste Version",
      "Feinschliff",
      "Wirkung",
    ]);
    expect(de.profile.location).toBe("Köln");
    expect(en.profile.location).toBe("Cologne");
    expect(de.projects[0].summary).not.toBe(en.projects[0].summary);
    expect(de.roles[0].principles[0]).not.toBe(en.roles[0].principles[0]);
    expect(de.timeline[0].title).not.toBe(en.timeline[0].title);
  });

  test("keeps the same structure in both languages", () => {
    const de = getContent("de"),
      en = getContent("en");
    expect(en.workflow.map((s) => s.key)).toEqual(de.workflow.map((s) => s.key));
    expect(en.roles.map((r) => r.principles.length)).toEqual(de.roles.map((r) => r.principles.length));
    expect(en.timeline.map((s) => s.placeholder)).toEqual(de.timeline.map((s) => s.placeholder));
    expect(en.statusStrip.length).toBe(3);
    expect(de.statusStrip.length).toBe(3);
    expect(en.about.length).toBe(de.about.length);
    expect(en.skills).toEqual(de.skills);
  });

  test("resolves every bilingual text of the source into the locale", () => {
    for (const locale of ["de", "en"] as const) {
      expect(getContent(locale)).toEqual(pickLocale(content, locale));
    }
  });

  test("never leaves a text empty or missing", () => {
    for (const locale of ["de", "en"] as const) {
      const values: unknown[] = [];
      const walk = (v: unknown) => {
        if (Array.isArray(v)) v.forEach(walk);
        else if (v && typeof v === "object") Object.values(v).forEach(walk);
        else values.push(v);
      };
      // Optionale Profilfelder (Instagram, Foto) dürfen leer sein und werden entfernt;
      // jedes andere fehlende Feld (undefined) lässt den Test scheitern.
      const c = getContent(locale);
      const requiredProfile: Partial<typeof c.profile> = { ...c.profile };
      delete requiredProfile.instagram;
      delete requiredProfile.photo;
      walk({ ...c, profile: requiredProfile });
      for (const v of values) {
        if (typeof v === "boolean") continue;
        expect(typeof v).toBe("string");
        expect((v as string).trim()).not.toBe("");
      }
    }
  });

  test("has no empty lists", () => {
    const c = getContent("de");
    expect(c.statusStrip).toHaveLength(3);
    expect(c.roles).toHaveLength(2);
    expect(c.skills.length).toBeGreaterThan(0);
    expect(c.about.length).toBeGreaterThan(0);
    expect(c.timeline.length).toBeGreaterThan(0);
    for (const r of c.roles) expect(r.principles.length).toBeGreaterThan(0);
    for (const p of c.projects) expect(p.tags.length).toBeGreaterThan(0);
  });

  test("keeps notes on stations that have one", () => {
    const withNote = getContent("en").timeline.filter((s) => s.note);
    expect(withNote.length).toBeGreaterThan(0);
  });

  test("placeholders use the locale's marker", () => {
    const de = JSON.stringify(getContent("de"));
    const en = JSON.stringify(getContent("en"));
    expect(de).toContain("[PLATZHALTER:");
    expect(en).toContain("[PLACEHOLDER:");
    // Das Profil (E-Mail) ist nicht übersetzt und daher ausgenommen.
    const withoutProfile = (l: Locale) => JSON.stringify({ ...getContent(l), profile: null });
    expect(withoutProfile("de")).not.toContain("[PLACEHOLDER:");
    expect(withoutProfile("en")).not.toContain("[PLATZHALTER:");
  });

  test("placeholder stations are flagged", () => {
    for (const s of getContent("de").timeline) {
      const marked = [s.period, s.title, s.place, s.note ?? ""].some((t) => t.includes("[PLATZHALTER:"));
      expect(Boolean(s.placeholder)).toBe(marked);
    }
  });
});
