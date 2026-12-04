import { act, cleanup, render, screen, within } from "@testing-library/react";
import { renderToString } from "react-dom/server";
import { afterEach, describe, expect, test } from "vitest";
import { getContent } from "../../src/content/select";
import { Hero } from "../../src/sections/Hero";

afterEach(cleanup);

async function renderHero(locale: "de" | "en") {
  await act(async () => {
    render(<Hero locale={locale} />);
  });
}

describe("Hero", () => {
  test("names the headline with the whole sentence, even though it is split into words", async () => {
    await renderHero("de");
    const h1 = screen.getByRole("heading", { level: 1, name: "Ich baue Wirkung. Nicht nur Wünsche." });
    expect(h1.querySelectorAll("[data-word]").length).toBe(6);
    expect(within(h1).getByText(".", { selector: "[data-accent]" })).toBeTruthy();
  });

  test("links the two buttons to the timeline and workflow sections", async () => {
    await renderHero("de");
    expect(screen.getByRole("link", { name: "Werdegang ansehen" }).getAttribute("href")).toBe("#werdegang");
    expect(screen.getByRole("link", { name: "So arbeite ich" }).getAttribute("href")).toBe("#arbeitsweise");
  });

  test("shows the current role first, then the past, then the studies", async () => {
    await renderHero("de");
    const items = within(screen.getByRole("list", { name: "Aktueller Stand" })).getAllByRole("listitem");
    expect(items.map((li) => li.textContent)).toEqual([
      "Seit 01.2027Product Engineer & IT Support bei Designery Health",
      "DavorWerkstudent WordPress & Webentwicklung",
      "StudiumInformatik an der IU",
    ]);
    expect(items.map((li) => li.hasAttribute("data-current"))).toEqual([true, false, false]);
  });

  test("uses English texts on the English page", async () => {
    await renderHero("en");
    const items = within(screen.getByRole("list", { name: "Status" })).getAllByRole("listitem");
    expect(items.map((li) => li.textContent)).toEqual(
      getContent("en").statusStrip.map((s) => `${s.label}${s.text}`),
    );
    expect(items[0].textContent).toBe("Since 01.2027Product Engineer & IT Support at Designery Health");
    expect(screen.getByRole("heading", { level: 1, name: "I build impact. Not just wishes." })).toBeTruthy();
    expect(screen.getByRole("link", { name: "View my journey" }).getAttribute("href")).toBe("#werdegang");
  });

  test("is fully visible in the server markup (no hidden start states inline)", () => {
    const html = renderToString(<Hero locale="de" />);
    expect(html).toContain("Ich baue");
    // Keine Inline-Stile, die etwas verstecken; versteckt wird nur über die Klasse js-motion.
    expect(html).not.toMatch(/style="[^"]*(opacity|transform|visibility)/);
  });

  test("is the start state of the companion orb", async () => {
    await renderHero("de");
    expect(document.querySelector("section[data-orb='hero']")).not.toBeNull();
  });
});
