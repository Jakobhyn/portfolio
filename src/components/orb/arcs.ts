import { isLand, rotate, slerp, type Sphere, type Vec3 } from "./geometry";

/** Mindesttiefe (rotiertes z), ab der ein Punkt sicher auf der Vorderseite liegt. */
export const ARC_FRONT = 0.35;
/** Bögen spannen zwischen 0.5 und 1.3 rad: sichtbar, aber nicht über die halbe Kugel. */
const MIN_ANGLE = 0.5;
const MAX_ANGLE = 1.3;

/**
 * Wählt zwei Land-Punkte auf der Vorderseite für einen Verbindungsbogen.
 * Gibt `null` zurück, wenn vorn kein passendes Paar liegt.
 */
export function pickArc(
  sphere: Sphere,
  rot: { yaw: number; tilt: number },
  rand: () => number,
): [number, number] | null {
  const { pos } = sphere;
  const front: number[] = [];
  for (let i = 0; i < sphere.n; i++) {
    if (!isLand(sphere.land[i])) continue;
    if (rotate(pos[i * 3], pos[i * 3 + 1], pos[i * 3 + 2], rot.yaw, rot.tilt)[2] >= ARC_FRONT) front.push(i);
  }
  if (front.length < 2) return null;

  const a = front[Math.floor(rand() * front.length)];
  const partners = front.filter((j) => {
    const dot = pos[a * 3] * pos[j * 3] + pos[a * 3 + 1] * pos[j * 3 + 1] + pos[a * 3 + 2] * pos[j * 3 + 2];
    const ang = Math.acos(Math.max(-1, Math.min(1, dot)));
    return ang >= MIN_ANGLE && ang <= MAX_ANGLE;
  });
  if (partners.length === 0) return null;
  return [a, partners[Math.floor(rand() * partners.length)]];
}

/** Punkt auf dem Bogen bei `u` (0..1), in der Mitte über die Oberfläche gehoben. */
export function arcPoint(a: Vec3, b: Vec3, u: number): Vec3 {
  const ang = Math.acos(Math.max(-1, Math.min(1, a[0] * b[0] + a[1] * b[1] + a[2] * b[2])));
  const h = 1 + Math.sin(Math.PI * u) * (0.12 + ang * 0.18);
  const v = slerp(a, b, u);
  return [v[0] * h, v[1] * h, v[2] * h];
}
