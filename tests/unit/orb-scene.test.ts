import { describe, expect, test } from "vitest";
import { createLayers, OrbScene, type FrameInput } from "../../src/components/orb/scene";
import { ORB_STATES } from "../../src/components/orb/states";

function input(over: Partial<FrameInput> = {}): FrameInput {
  return {
    width: 1440,
    height: 900,
    mobile: false,
    reduced: false,
    t: 0,
    dt: 1 / 60,
    state: ORB_STATES.hero,
    yaw: 0.4,
    tilt: 0.28,
    intro: 1,
    ring: 1,
    flash: 0,
    pointer: null,
    ...over,
  };
}

function run(scene: OrbScene, seconds: number, over: Partial<FrameInput> = {}) {
  const layers = createLayers(scene.sphere.n);
  let max = 0;
  for (let t = 0; t < seconds; t += 1 / 60) {
    scene.draw(input({ t, yaw: 0.4 + t * 0.09, ...over }), layers);
    max = Math.max(max, scene.arcCount);
  }
  return { layers, max };
}

describe("OrbScene", () => {
  test("never shows more than 4 arcs on desktop and 2 on phones", () => {
    // Wenige Punkte reichen für die Bogen-Logik und halten den Test auch unter Stryker schnell.
    const desktop = run(new OrbScene(600), 10).max;
    expect(desktop).toBeLessThanOrEqual(4);
    expect(desktop).toBeGreaterThan(1);
    const phone = run(new OrbScene(600), 10, { mobile: true, width: 390, state: { ...ORB_STATES.hero, brightness: 1 } });
    expect(phone.max).toBeLessThanOrEqual(2);
    expect(phone.max).toBeGreaterThan(0);
  }, 20000);

  test("draws no arcs with reduced motion", () => {
    expect(run(new OrbScene(600), 6, { reduced: true }).max).toBe(0);
  });

  test("draws roughly half the dots at low frame rate", () => {
    const layers = createLayers(2400);
    const scene = new OrbScene(2400);
    scene.draw(input(), layers);
    const full = layers.dots.count;
    scene.half = true;
    scene.draw(input(), layers);
    expect(layers.dots.count).toBeGreaterThan(full * 0.4);
    expect(layers.dots.count).toBeLessThan(full * 0.6);
  });

  test("draws nothing when the orb is far below the screen", () => {
    const layers = createLayers(2400);
    const res = new OrbScene(2400).draw(input({ state: { ...ORB_STATES.projects, y: 3 } }), layers);
    expect(res).toBeNull();
    expect(layers.dots.count).toBe(0);
  });

  test("centres the orb at the state position", () => {
    const layers = createLayers(2400);
    const res = new OrbScene(2400).draw(input(), layers)!;
    expect(res.cx).toBeCloseTo(0.7 * 1440);
    expect(res.cy).toBeCloseTo(0.5 * 900);
    expect(res.radius).toBeCloseTo(1.05 * 900 * 0.42);
  });

  test("lifts and tints dots near the mouse", () => {
    const scene = new OrbScene(2400);
    const layers = createLayers(2400);
    scene.draw(input({ pointer: { x: 0.7 * 1440, y: 450 } }), layers);
    let accent = 0;
    for (let i = 0; i < layers.dots.count; i++) if (layers.dots.color[i * 4 + 2] > 0.9) accent++;
    expect(accent).toBeGreaterThan(10);
  });
});
