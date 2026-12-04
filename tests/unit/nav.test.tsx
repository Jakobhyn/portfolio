import { cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, test } from "vitest";
import { LANG_STORAGE_KEY } from "../../src/lib/lang";
import { LangSwitch } from "../../src/components/ui/LangSwitch";
import { Placeholder } from "../../src/components/ui/Placeholder";
import { Nav, activeSection } from "../../src/sections/Nav";
import { Footer } from "../../src/sections/Footer";
import { LegalPage } from "../../src/sections/LegalPage";

afterEach(cleanup);

function scrollTo(y: number) {
  Object.defineProperty(window, "scrollY", { value: y, configurable: true });
  fireEvent.scroll(window);
}
beforeEach(() => localStorage.clear());

const anchors = ["#werdegang", "#arbeitsweise", "#rolle", "#koennen", "#projekte", "#kontakt"];

describe("Nav", () => {
  test("renders the German section links as in-page anchors", () => {
    render(<Nav locale="de" />);
    const nav = screen.getByRole("navigation", { name: "Hauptnavigation" });
    const links = ["Werdegang", "Arbeitsweise", "Rolle", "Können", "Projekte", "Kontakt"].map((label) =>
      within(nav).getAllByRole("link", { name: label })[0],
    );
    expect(links.map((l) => l.getAttribute("href"))).toEqual(anchors);
    expect(screen.getAllByRole("link", { name: "Kontakt aufnehmen" })[0].getAttribute("href")).toBe("#kontakt");
  });

  test("uses the same anchors with English labels", () => {
    render(<Nav locale="en" />);
    const nav = screen.getByRole("navigation", { name: "Main navigation" });
    const links = ["Journey", "Approach", "Role", "Skills", "Projects", "Contact"].map((label) =>
      within(nav).getAllByRole("link", { name: label })[0],
    );
    expect(links.map((l) => l.getAttribute("href"))).toEqual(anchors);
    expect(screen.getAllByRole("link", { name: "Get in touch" })[0].getAttribute("href")).toBe("#kontakt");
  });

  test("menu button toggles the mobile menu", () => {
    render(<Nav locale="de" />);
    const button = screen.getByRole("button", { name: "Menü öffnen" });
    expect(button.getAttribute("aria-expanded")).toBe("false");
    fireEvent.click(button);
    expect(button.getAttribute("aria-expanded")).toBe("true");
    expect(button.getAttribute("aria-label")).toBe("Menü schließen");
    const menu = document.getElementById(button.getAttribute("aria-controls")!)!;
    expect(menu.hidden).toBe(false);
    fireEvent.click(within(menu).getByRole("link", { name: "Projekte" }));
    expect(button.getAttribute("aria-expanded")).toBe("false");
    expect(menu.hidden).toBe(true);
  });

  test("becomes compact after scrolling past 80px", () => {
    render(<Nav locale="de" />);
    const header = screen.getByRole("banner");
    expect(header.dataset.compact).toBe("false");
    scrollTo(81);
    expect(header.dataset.compact).toBe("true");
    scrollTo(80);
    expect(header.dataset.compact).toBe("false");
  });

  test("slides away when scrolling down and comes back when scrolling up", () => {
    render(<Nav locale="de" />);
    const header = screen.getByRole("banner");
    scrollTo(0);
    scrollTo(400);
    expect(header.dataset.hidden).toBe("true");
    scrollTo(350);
    expect(header.dataset.hidden).toBe("false");
    scrollTo(60);
    scrollTo(100);
    // Nahe am Seitenanfang bleibt sie sichtbar.
    expect(header.dataset.hidden).toBe("false");
  });

  test("stays visible while the mobile menu is open", () => {
    render(<Nav locale="de" />);
    const header = screen.getByRole("banner");
    scrollTo(0);
    fireEvent.click(screen.getByRole("button", { name: "Menü öffnen" }));
    scrollTo(500);
    expect(header.dataset.hidden).toBe("false");
  });

});

describe("activeSection", () => {
  const sections = [
    { id: "werdegang", top: 1000 },
    { id: "arbeitsweise", top: 2000 },
    { id: "kontakt", top: 3000 },
  ];

  test("is none above the first section", () => {
    expect(activeSection(sections, 500)).toBeNull();
  });

  test("is the last section whose top has passed the probe line", () => {
    expect(activeSection(sections, 1000)).toBe("werdegang");
    expect(activeSection(sections, 2999)).toBe("arbeitsweise");
    expect(activeSection(sections, 9000)).toBe("kontakt");
  });

  test("works with unsorted input", () => {
    expect(activeSection([...sections].reverse(), 2500)).toBe("arbeitsweise");
  });
});

describe("LangSwitch", () => {
  test("links from German to /en/ and remembers the choice", () => {
    render(<LangSwitch locale="de" />);
    const link = screen.getByRole("link", { name: "English version" });
    expect(link.getAttribute("href")).toBe("/en/");
    expect(link.getAttribute("hreflang")).toBe("en");
    fireEvent.click(link);
    expect(localStorage.getItem(LANG_STORAGE_KEY)).toBe("en");
  });

  test("links from English back to / and remembers the choice", () => {
    render(<LangSwitch locale="en" />);
    const link = screen.getByRole("link", { name: "Deutsche Version" });
    expect(link.getAttribute("href")).toBe("/");
    fireEvent.click(link);
    expect(localStorage.getItem(LANG_STORAGE_KEY)).toBe("de");
  });

  test("can point to the matching page in the other language", () => {
    render(<LangSwitch locale="de" href="/en/imprint/" />);
    expect(screen.getByRole("link", { name: "English version" }).getAttribute("href")).toBe("/en/imprint/");
  });
});

describe("Footer", () => {
  test("shows social links and the legal pages of the locale", () => {
    render(<Footer locale="de" />);
    expect(screen.getByRole("link", { name: "GitHub" }).getAttribute("href")).toBe("https://github.com/Jakobhyn");
    expect(screen.getByRole("link", { name: "LinkedIn" })).toBeTruthy();
    expect(screen.queryByRole("link", { name: "Instagram" })).toBeNull();
    expect(screen.getByRole("link", { name: "Impressum" }).getAttribute("href")).toBe("/impressum/");
    expect(screen.getByRole("link", { name: "Datenschutz" }).getAttribute("href")).toBe("/datenschutz/");
  });

  test("links to the English legal pages", () => {
    render(<Footer locale="en" />);
    expect(screen.getByRole("link", { name: "Imprint" }).getAttribute("href")).toBe("/en/imprint/");
    expect(screen.getByRole("link", { name: "Privacy" }).getAttribute("href")).toBe("/en/privacy/");
  });
});

describe("Placeholder and LegalPage", () => {
  test("Placeholder shows its label and is marked", () => {
    render(<Placeholder label="[PLATZHALTER: Foto]" />);
    const el = screen.getByText("[PLATZHALTER: Foto]");
    expect(el.closest("[data-placeholder]")).not.toBeNull();
  });

  test("German imprint shows heading and marked placeholders", () => {
    render(<LegalPage locale="de" page="imprint" />);
    expect(screen.getByRole("heading", { level: 1, name: "Impressum" })).toBeTruthy();
    expect(screen.getByText("[PLATZHALTER: Anschrift]")).toBeTruthy();
    expect(screen.getByRole("link", { name: "English version" }).getAttribute("href")).toBe("/en/imprint/");
  });

  test("English privacy page uses English placeholders", () => {
    render(<LegalPage locale="en" page="privacy" />);
    expect(screen.getByRole("heading", { level: 1, name: "Privacy policy" })).toBeTruthy();
    expect(screen.getByText("[PLACEHOLDER: privacy policy text]")).toBeTruthy();
    expect(screen.getByRole("link", { name: "Deutsche Version" }).getAttribute("href")).toBe("/datenschutz/");
  });
});
