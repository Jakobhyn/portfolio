/** Reibung des Nachschwingens: etwa 6 % Verlust pro Bild bei 60 fps (wie in der Vorschau). */
export const SPIN_FRICTION = -Math.log(0.94) * 60;

/** Bremst eine Drehgeschwindigkeit zeitbasiert ab; sehr kleine Reste werden zu 0. */
export function stepInertia(v: number, dt: number, friction: number): number {
  if (dt <= 0) return v;
  const next = v * Math.exp(-friction * dt);
  return Math.abs(next) < 1e-6 ? 0 : next;
}
