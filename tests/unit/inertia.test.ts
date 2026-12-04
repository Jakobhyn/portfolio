import { describe, expect, test } from "vitest";
import { SPIN_FRICTION, stepInertia } from "../../src/components/orb/inertia";

describe("stepInertia", () => {
  test("decays towards zero", () => {
    let v = 0.2;
    for (let i = 0; i < 300; i++) v = stepInertia(v, 1 / 60, SPIN_FRICTION);
    expect(Math.abs(v)).toBeLessThan(1e-4);
  });

  test("never changes sign", () => {
    let v = -0.5;
    for (let i = 0; i < 100; i++) {
      v = stepInertia(v, 0.05, SPIN_FRICTION);
      expect(v).toBeLessThanOrEqual(0);
    }
  });

  test("keeps the value when no time passes", () => {
    expect(stepInertia(0.3, 0, SPIN_FRICTION)).toBe(0.3);
  });

  test("snaps tiny values to exactly zero", () => {
    expect(stepInertia(1e-7, 1 / 60, SPIN_FRICTION)).toBe(0);
  });

  test("decays like the preview (about 6 % per frame at 60 fps)", () => {
    expect(stepInertia(1, 1 / 60, SPIN_FRICTION)).toBeCloseTo(0.94, 3);
  });
});
