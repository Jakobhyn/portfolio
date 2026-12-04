import { Euler, Vector3 } from "three";
import { describe, expect, test } from "vitest";
import {
  fibonacciSphere,
  isLand,
  mulberry32,
  ringPoint,
  rotate,
  slerp,
} from "../../src/components/orb/geometry";

describe("fibonacciSphere", () => {
  test("creates n points on the unit sphere", () => {
    const s = fibonacciSphere(500);
    expect(s.n).toBe(500);
    expect(s.pos.length).toBe(1500);
    expect(s.land.length).toBe(500);
    for (let i = 0; i < s.n; i++) {
      const len = Math.hypot(s.pos[i * 3], s.pos[i * 3 + 1], s.pos[i * 3 + 2]);
      expect(len).toBeCloseTo(1, 5);
    }
  });

  test("has both land and water", () => {
    const s = fibonacciSphere(2400);
    let land = 0;
    for (let i = 0; i < s.n; i++) if (isLand(s.land[i])) land++;
    expect(land).toBeGreaterThan(s.n * 0.15);
    expect(land).toBeLessThan(s.n * 0.85);
  });

  test("spreads points from pole to pole", () => {
    const s = fibonacciSphere(100);
    expect(s.pos[1]).toBeGreaterThan(0.95);
    expect(s.pos[99 * 3 + 1]).toBeLessThan(-0.95);
  });
});

describe("rotate", () => {
  test("matches three.js Euler XYZ (yaw around y, then tilt around x)", () => {
    const p: [number, number, number] = [0.3, -0.5, 0.8];
    const yaw = 0.7;
    const tilt = -0.35;
    const v = new Vector3(...p).applyEuler(new Euler(tilt, yaw, 0, "XYZ"));
    const r = rotate(p[0], p[1], p[2], yaw, tilt);
    expect(r[0]).toBeCloseTo(v.x);
    expect(r[1]).toBeCloseTo(v.y);
    expect(r[2]).toBeCloseTo(v.z);
  });

  test("leaves points untouched without rotation", () => {
    expect(rotate(1, 2, 3, 0, 0)).toEqual([1, 2, 3]);
  });
});

describe("slerp", () => {
  const a: [number, number, number] = [1, 0, 0];
  const b: [number, number, number] = [0, 1, 0];

  test("starts at a and ends at b", () => {
    slerp(a, b, 0).forEach((v, i) => expect(v).toBeCloseTo(a[i]));
    slerp(a, b, 1).forEach((v, i) => expect(v).toBeCloseTo(b[i]));
  });

  test("stays on the sphere halfway", () => {
    const m = slerp(a, b, 0.5);
    expect(Math.hypot(...m)).toBeCloseTo(1);
    expect(m[0]).toBeCloseTo(Math.SQRT1_2);
  });

  test("returns a for identical points", () => {
    expect(slerp(a, a, 0.5)).toEqual(a);
  });
});

describe("ringPoint", () => {
  test("lies at the ring radius", () => {
    const p = ringPoint(1.1, 1.37, 0.3, -0.31);
    expect(Math.hypot(...p)).toBeCloseTo(1.37);
  });

  test("an untilted ring has no depth at angle 0", () => {
    const p = ringPoint(0, 2, 0, 0);
    expect(p[0]).toBeCloseTo(2);
    expect(p[1]).toBeCloseTo(0);
    expect(p[2]).toBeCloseTo(0);
  });
});

describe("mulberry32", () => {
  test("is deterministic and in 0..1", () => {
    const a = mulberry32(7);
    const b = mulberry32(7);
    for (let i = 0; i < 50; i++) {
      const x = a();
      expect(x).toBe(b());
      expect(x).toBeGreaterThanOrEqual(0);
      expect(x).toBeLessThan(1);
    }
  });
});
