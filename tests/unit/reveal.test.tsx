import { renderToString } from "react-dom/server";
import { describe, expect, test } from "vitest";
import { Reveal } from "../../src/components/motion/Reveal";

describe("Reveal", () => {
  test("renders its children visibly in the server markup", () => {
    const html = renderToString(<Reveal>Hallo</Reveal>);
    expect(html).toContain("Hallo");
    expect(html).not.toMatch(/opacity:\s*0/);
    expect(html).not.toContain("visibility:hidden");
  });
});
