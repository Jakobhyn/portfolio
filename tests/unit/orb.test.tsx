import { act, cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, test, vi } from "vitest";
import { Orb, hasWebGL } from "../../src/components/orb/Orb";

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
