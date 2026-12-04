import { act, cleanup, render, screen, within } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, test, vi } from "vitest";
import { Orb, hasWebGL } from "../../src/components/orb/Orb";
import { Hero } from "../../src/sections/Hero";
import { getContent } from "../../src/content/select";

const originalGetContext = HTMLCanvasElement.prototype.getContext;

afterEach(() => {
  cleanup();
  HTMLCanvasElement.prototype.getContext = originalGetContext;
  vi.restoreAllMocks();
});

function mockGetContext(result: unknown) {
  HTMLCanvasElement.prototype.getContext = (() => result) as typeof HTMLCanvasElement.prototype.getContext;
}

describe("hasWebGL", () => {
  test("is false when no WebGL context can be created", () => {
    mockGetContext(null);
    expect(hasWebGL()).toBe(false);
  });

  test("is true when a WebGL context exists", () => {
    mockGetContext({});
    expect(hasWebGL()).toBe(true);
  });

  test("is false when creating a context throws", () => {
    HTMLCanvasElement.prototype.getContext = () => {
      throw new Error("blocked");
    };
    expect(hasWebGL()).toBe(false);
  });
});

describe("Orb", () => {
  test("shows the SVG fallback without WebGL", async () => {
    mockGetContext(null);
    await act(async () => {
      render(<Orb />);
    });
    expect(screen.getByTestId("orb-fallback")).toBeTruthy();
    expect(screen.queryByTestId("orb-canvas")).toBeNull();
  });

  test("fallback is decorative and hidden from screen readers", async () => {
    mockGetContext(null);
    await act(async () => {
      render(<Orb />);
    });
    expect(screen.getByTestId("orb-fallback").closest("[aria-hidden='true']")).not.toBeNull();
  });
});

describe("Hero", () => {
  beforeEach(() => mockGetContext(null));

  test("renders both headline lines with the accent dot", async () => {
    await act(async () => {
      render(<Hero locale="de" />);
    });
    const h1 = screen.getByRole("heading", { level: 1 });
    expect(h1.textContent).toBe("Ich baue Wirkung.Nicht nur Wünsche.");
    expect(within(h1).getByText(".", { selector: "[data-accent]" })).toBeTruthy();
  });

  test("links the two buttons to the timeline and workflow sections", async () => {
    await act(async () => {
      render(<Hero locale="de" />);
    });
    expect(screen.getByRole("link", { name: "Werdegang ansehen" }).getAttribute("href")).toBe("#werdegang");
    expect(screen.getByRole("link", { name: "So arbeite ich" }).getAttribute("href")).toBe("#arbeitsweise");
  });

  test("shows the three status entries in English too", async () => {
    await act(async () => {
      render(<Hero locale="en" />);
    });
    const strip = screen.getByRole("list", { name: "Status" });
    const items = within(strip).getAllByRole("listitem");
    expect(items.map((li) => li.textContent)).toEqual(
      getContent("en").statusStrip.map((s) => `${s.label}${s.text}`),
    );
    expect(screen.getByRole("link", { name: "View my journey" }).getAttribute("href")).toBe("#werdegang");
    expect(screen.getByText(/^Cologne · /)).toBeTruthy();
  });

  test("highlights only the last status entry", async () => {
    await act(async () => {
      render(<Hero locale="de" />);
    });
    const items = within(screen.getByRole("list", { name: "Aktueller Stand" })).getAllByRole("listitem");
    expect(items.map((li) => li.hasAttribute("data-current"))).toEqual([false, false, true]);
  });
});
