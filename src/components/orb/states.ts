/**
 * Zustände der Begleiter-Kugel je Abschnitt (Bewegungs-Drehbuch, Abschnitt 3).
 * x/y: Mittelpunkt in Bruchteilen des Bildschirms; size: relativ zur Grundgröße;
 * brightness: Helligkeit 0..1; ring2: Sichtbarkeit des zweiten Rings 0..1.
 */
export interface OrbState {
  x: number;
  y: number;
  size: number;
  brightness: number;
  ring2: number;
}

export type OrbKey = "hero" | "side" | "timeline" | "workflow" | "role" | "projects" | "contact";

export const ORB_STATES: Record<OrbKey, OrbState> = {
  hero: { x: 0.7, y: 0.5, size: 1.05, brightness: 1, ring2: 0 },
  side: { x: 0.86, y: 0.74, size: 0.62, brightness: 0.5, ring2: 0 },
  timeline: { x: 0.78, y: 0.5, size: 0.62, brightness: 0.75, ring2: 0.5 },
  workflow: { x: 0.68, y: 0.48, size: 0.92, brightness: 1, ring2: 0 },
  role: { x: 0.5, y: 0.52, size: 0.9, brightness: 0.38, ring2: 1 },
  projects: { x: 0.88, y: 1.3, size: 0.6, brightness: 0.15, ring2: 0 },
  contact: { x: 0.5, y: 1.17, size: 1.6, brightness: 0.85, ring2: 0.6 },
};

const FIELDS = ["x", "y", "size", "brightness", "ring2"] as const;

export function interpolate(a: OrbState, b: OrbState, t: number): OrbState {
  const k = Math.max(0, Math.min(1, t));
  const out = { ...a };
  for (const f of FIELDS) out[f] = a[f] + (b[f] - a[f]) * k;
  return out;
}

export interface OrbKeyframe {
  top: number;
  key: OrbKey;
}

/**
 * Zwei Haltepunkte je Abschnitt: der Zustand gilt, solange der Abschnitt den
 * Bildschirm füllt, und wechselt in den Lücken dazwischen.
 */
export function buildKeys(sections: { top: number; bottom: number; key: OrbKey }[], viewport: number): OrbKeyframe[] {
  return [...sections]
    .sort((a, b) => a.top - b.top)
    .flatMap((s) => {
      const start = s.top - viewport * 0.4;
      const end = Math.max(start + 1, s.bottom - viewport * 0.6);
      return [
        { top: start, key: s.key },
        { top: end, key: s.key },
      ];
    });
}

/** Zustand bei Scrollposition `y`, mit weichem Übergang (smoothstep) zwischen Haltepunkten. */
export function stateAt(keys: OrbKeyframe[], y: number): OrbState {
  if (keys.length === 0) return ORB_STATES.hero;
  if (y <= keys[0].top) return ORB_STATES[keys[0].key];
  for (let i = 0; i < keys.length - 1; i++) {
    const a = keys[i];
    const b = keys[i + 1];
    if (y < b.top) {
      const t = (y - a.top) / (b.top - a.top);
      return interpolate(ORB_STATES[a.key], ORB_STATES[b.key], t * t * (3 - 2 * t));
    }
  }
  return ORB_STATES[keys[keys.length - 1].key];
}
