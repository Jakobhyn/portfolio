import { expect, test } from "vitest";

// Nur ein Pipeline-Check: beweist, dass Vitest in CI und lokal läuft.
test("pipeline smoke", () => {
  expect(1 + 1).toBe(2);
});
