import { describe, expect, test } from "vitest";
import { ORB_STATES, buildKeys, interpolate, stateAt, type OrbState } from "../../src/components/orb/states";

describe("ORB_STATES", () => {
  test("matches the table of the motion script", () => {
    expect(ORB_STATES.hero).toEqual({ x: 0.7, y: 0.5, size: 1.05, brightness: 1, ring2: 0 });
    expect(ORB_STATES.side).toEqual({ x: 0.86, y: 0.74, size: 0.62, brightness: 0.5, ring2: 0 });
    expect(ORB_STATES.timeline).toEqual({ x: 0.78, y: 0.5, size: 0.62, brightness: 0.75, ring2: 0.5 });
    expect(ORB_STATES.workflow).toEqual({ x: 0.68, y: 0.48, size: 0.92, brightness: 1, ring2: 0 });
    expect(ORB_STATES.role).toEqual({ x: 0.5, y: 0.52, size: 0.9, brightness: 0.38, ring2: 1 });
    expect(ORB_STATES.projects).toEqual({ x: 0.88, y: 1.3, size: 0.6, brightness: 0.15, ring2: 0 });
    expect(ORB_STATES.contact).toEqual({ x: 0.5, y: 1.17, size: 1.6, brightness: 0.85, ring2: 0.6 });
  });
});

const A: OrbState = { x: 0, y: 0, size: 1, brightness: 0, ring2: 0 };
const B: OrbState = { x: 1, y: 2, size: 3, brightness: 1, ring2: 1 };

describe("interpolate", () => {
  test("returns the start at 0 and the end at 1", () => {
    expect(interpolate(A, B, 0)).toEqual(A);
    expect(interpolate(A, B, 1)).toEqual(B);
  });

  test("returns the mean at 0.5", () => {
    expect(interpolate(A, B, 0.5)).toEqual({ x: 0.5, y: 1, size: 2, brightness: 0.5, ring2: 0.5 });
  });

  test("clamps t outside 0..1", () => {
    expect(interpolate(A, B, -1)).toEqual(A);
    expect(interpolate(A, B, 2)).toEqual(B);
  });
});

describe("stateAt", () => {
  const keys = [
    { top: 0, key: "hero" as const },
    { top: 1000, key: "side" as const },
    { top: 2000, key: "contact" as const },
  ];

  test("is the hero state without any keys", () => {
    expect(stateAt([], 500)).toEqual(ORB_STATES.hero);
  });

  test("is the first state before the first key and the last after the last", () => {
    expect(stateAt(keys, -50)).toEqual(ORB_STATES.hero);
    expect(stateAt(keys, 0)).toEqual(ORB_STATES.hero);
    expect(stateAt(keys, 2000)).toEqual(ORB_STATES.contact);
    expect(stateAt(keys, 9000)).toEqual(ORB_STATES.contact);
  });

  test("blends between neighbouring keys with an eased midpoint", () => {
    const mid = stateAt(keys, 500);
    expect(mid.x).toBeCloseTo((ORB_STATES.hero.x + ORB_STATES.side.x) / 2);
    expect(mid.size).toBeCloseTo((ORB_STATES.hero.size + ORB_STATES.side.size) / 2);
    // Ease in-out: after a quarter, less than a quarter of the way.
    const q = stateAt(keys, 250);
    const linear = ORB_STATES.hero.x + (ORB_STATES.side.x - ORB_STATES.hero.x) * 0.25;
    expect(q.x).toBeLessThan(linear);
    expect(q.x).toBeGreaterThan(ORB_STATES.hero.x);
  });

  test("uses the right pair further down the page", () => {
    expect(stateAt(keys, 1500).brightness).toBeCloseTo(
      (ORB_STATES.side.brightness + ORB_STATES.contact.brightness) / 2,
    );
  });
});

describe("buildKeys", () => {
  test("holds each section's state while it fills the screen", () => {
    const keys = buildKeys(
      [
        { top: 0, bottom: 1000, key: "hero" },
        { top: 1000, bottom: 3000, key: "side" },
      ],
      1000,
    );
    expect(keys).toEqual([
      { top: -400, key: "hero" },
      { top: 400, key: "hero" },
      { top: 600, key: "side" },
      { top: 2400, key: "side" },
    ]);
  });

  test("keeps both keys of a short section in order", () => {
    const keys = buildKeys([{ top: 0, bottom: 100, key: "side" }], 1000);
    expect(keys[1].top).toBeGreaterThan(keys[0].top);
  });

  test("sorts sections by position", () => {
    const keys = buildKeys(
      [
        { top: 2000, bottom: 3000, key: "contact" },
        { top: 0, bottom: 1000, key: "hero" },
      ],
      1000,
    );
    expect(keys.map((k) => k.key)).toEqual(["hero", "hero", "contact", "contact"]);
  });
});
