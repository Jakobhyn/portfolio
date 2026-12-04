/** Reine Geometrie der Begleiter-Kugel. Keine DOM- oder three.js-Abhängigkeit. */

export type Vec3 = [number, number, number];

/** Punkte auf der Einheitskugel plus „Land“-Wert je Punkt. */
export interface Sphere {
  n: number;
  /** x, y, z je Punkt hintereinander. */
  pos: Float32Array;
  /** Land-Wert je Punkt; Land ist alles über `LAND_THRESHOLD`. */
  land: Float32Array;
}

export const LAND_THRESHOLD = 0.2;

/** Weiches Rauschen aus Sinuswellen: ergibt Landmassen ohne echte Weltkarte. */
export function landValue(x: number, y: number, z: number): number {
  return (
    Math.sin(3.1 * x + 1.7) * Math.sin(2.3 * y + 0.5) * Math.sin(2.9 * z + 2.1) +
    0.55 * Math.sin(5.3 * x - 2.2 * z + 0.9) * Math.sin(4.7 * y + 1.3) +
    0.25 * Math.sin(9.1 * y + 7.3 * z)
  );
}

export const isLand = (value: number) => value > LAND_THRESHOLD;

/**
 * Gleichmäßig verteilte Punkte (Fibonacci-Kugel), vom Nord- zum Südpol.
 * Benachbarte Indizes liegen auf einer Spirale, daher deckt auch jeder zweite
 * Punkt noch die ganze Kugel ab (wichtig für das Halbieren bei niedriger Bildrate).
 */
export function fibonacciSphere(n: number): Sphere {
  const pos = new Float32Array(n * 3);
  const land = new Float32Array(n);
  for (let i = 0; i < n; i++) {
    const y = 1 - (2 * (i + 0.5)) / n;
    const r = Math.sqrt(1 - y * y);
    const th = i * 2.399963;
    const x = Math.cos(th) * r;
    const z = Math.sin(th) * r;
    pos[i * 3] = x;
    pos[i * 3 + 1] = y;
    pos[i * 3 + 2] = z;
    land[i] = landValue(x, y, z);
  }
  return { n, pos, land };
}

/**
 * Dreht erst um die y-Achse (`yaw`), dann um die x-Achse (`tilt`) – genau wie
 * three.js mit `Euler(tilt, yaw, 0, "XYZ")`. Positives z zeigt zum Betrachter.
 */
export function rotate(x: number, y: number, z: number, yaw: number, tilt: number): Vec3 {
  const cY = Math.cos(yaw);
  const sY = Math.sin(yaw);
  const cT = Math.cos(tilt);
  const sT = Math.sin(tilt);
  const x1 = x * cY + z * sY;
  const z1 = -x * sY + z * cY;
  return [x1, y * cT - z1 * sT, y * sT + z1 * cT];
}

/** Kugel-Interpolation zwischen zwei Einheitsvektoren. */
export function slerp(a: Vec3, b: Vec3, t: number): Vec3 {
  const dot = Math.max(-1, Math.min(1, a[0] * b[0] + a[1] * b[1] + a[2] * b[2]));
  const d = Math.acos(dot);
  if (d < 1e-6) return [a[0], a[1], a[2]];
  const s = Math.sin(d);
  const k1 = Math.sin((1 - t) * d) / s;
  const k2 = Math.sin(t * d) / s;
  return [a[0] * k1 + b[0] * k2, a[1] * k1 + b[1] * k2, a[2] * k1 + b[2] * k2];
}

/** Orbit-Ringe: Radius (in Kugelradien), Neigung nach hinten, Drehung in der Bildebene. */
export const RING = { radius: 1.37, tilt: Math.asin(150 / 520), roll: (-18 * Math.PI) / 180 } as const;
export const RING2 = { radius: 1.17, tilt: 1.05, roll: (28 * Math.PI) / 180 } as const;

/** Punkt auf einem Ring beim Winkel `a`. Die Ringe drehen sich nicht mit der Kugel. */
export function ringPoint(a: number, radius: number, tilt: number, roll: number): Vec3 {
  const x = Math.cos(a) * radius;
  const z0 = Math.sin(a) * radius;
  const y = -z0 * Math.sin(tilt);
  const z = z0 * Math.cos(tilt);
  return [x * Math.cos(roll) - y * Math.sin(roll), x * Math.sin(roll) + y * Math.cos(roll), z];
}

/** Kleiner, deterministischer Zufallsgenerator (für Tests und stabile Startwerte). */
export function mulberry32(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
