import { describe, expect, test } from "vitest";
import { ARC_FRONT, arcPoint, pickArc } from "../../src/components/orb/arcs";
import { fibonacciSphere, isLand, mulberry32, rotate, type Sphere } from "../../src/components/orb/geometry";

function depth(s: Sphere, i: number, yaw: number, tilt: number) {
  return rotate(s.pos[i * 3], s.pos[i * 3 + 1], s.pos[i * 3 + 2], yaw, tilt)[2];
}

function angle(s: Sphere, i: number, j: number) {
  const d = s.pos[i * 3] * s.pos[j * 3] + s.pos[i * 3 + 1] * s.pos[j * 3 + 1] + s.pos[i * 3 + 2] * s.pos[j * 3 + 2];
  return Math.acos(Math.max(-1, Math.min(1, d)));
}

describe("pickArc", () => {
  const sphere = fibonacciSphere(2400);

  test("only connects land points on the front side, at a moderate distance", () => {
    const rand = mulberry32(1);
    for (const [yaw, tilt] of [
      [0, 0],
      [1.2, 0.3],
      [3, -0.4],
      [5.5, 0.1],
    ]) {
      for (let k = 0; k < 20; k++) {
        const arc = pickArc(sphere, { yaw, tilt }, rand);
        expect(arc).not.toBeNull();
        const [i, j] = arc!;
        expect(i).not.toBe(j);
        for (const p of [i, j]) {
          expect(isLand(sphere.land[p])).toBe(true);
          expect(depth(sphere, p, yaw, tilt)).toBeGreaterThanOrEqual(ARC_FRONT);
        }
        const a = angle(sphere, i, j);
        expect(a).toBeGreaterThanOrEqual(0.5);
        expect(a).toBeLessThanOrEqual(1.3);
      }
    }
  });

  test("returns null when no land faces the viewer", () => {
    const water: Sphere = { ...sphere, land: new Float32Array(sphere.n).fill(-1) };
    expect(pickArc(water, { yaw: 0, tilt: 0 }, mulberry32(2))).toBeNull();
  });
});

describe("arcPoint", () => {
  const a: [number, number, number] = [1, 0, 0];
  const b: [number, number, number] = [0, 0, 1];

  test("starts and ends on the surface", () => {
    expect(Math.hypot(...arcPoint(a, b, 0))).toBeCloseTo(1);
    expect(Math.hypot(...arcPoint(a, b, 1))).toBeCloseTo(1);
  });

  test("rises above the surface in the middle", () => {
    expect(Math.hypot(...arcPoint(a, b, 0.5))).toBeGreaterThan(1.1);
  });
});
