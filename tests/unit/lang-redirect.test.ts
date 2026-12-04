import { describe, expect, test } from "vitest";
import { LANG_REDIRECT_SCRIPT } from "../../src/components/LangRedirect";

/** Führt das Inline-Skript mit einem nachgebauten Browser-Umfeld aus. */
function run(opts: { languages?: string[]; language?: string; stored?: string | null; storageThrows?: boolean; hash?: string }) {
  const replaced: string[] = [];
  const navigator = { languages: opts.languages ?? [], language: opts.language ?? "" };
  const localStorage = {
    getItem: (key: string) => {
      if (opts.storageThrows) throw new Error("blocked");
      return key === "lang" ? (opts.stored ?? null) : null;
    },
  };
  const location = { hash: opts.hash ?? "", replace: (url: string) => replaced.push(url) };
  new Function("navigator", "localStorage", "location", LANG_REDIRECT_SCRIPT)(navigator, localStorage, location);
  return replaced;
}

describe("LANG_REDIRECT_SCRIPT", () => {
  test("redirects an English browser to /en/ and keeps the anchor", () => {
    expect(run({ languages: ["en-US"], hash: "#projekte" })).toEqual(["/en/#projekte"]);
  });

  test("leaves a German browser alone", () => {
    expect(run({ languages: ["de-DE"] })).toEqual([]);
  });

  test("respects a stored choice", () => {
    expect(run({ languages: ["en-US"], stored: "de" })).toEqual([]);
    expect(run({ languages: ["de-DE"], stored: "en" })).toEqual(["/en/"]);
  });

  test("falls back to navigator.language when languages is empty", () => {
    expect(run({ languages: [], language: "fr-FR" })).toEqual(["/en/"]);
    expect(run({ languages: [], language: "de" })).toEqual([]);
  });

  test("still decides by language when storage is blocked", () => {
    expect(run({ languages: ["en-US"], storageThrows: true })).toEqual(["/en/"]);
  });
});
