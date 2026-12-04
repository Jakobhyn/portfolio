import { arcPoint, pickArc } from "./arcs";
import { RING, RING2, fibonacciSphere, isLand, mulberry32, ringPoint, rotate, type Sphere, type Vec3 } from "./geometry";
import type { OrbState } from "./states";

/**
 * Baut jedes Bild der Begleiter-Kugel als Liste von Punkten und Linien in
 * Bildschirm-Pixeln (y nach unten). three.js zeichnet diese Listen nur noch.
 * So bleibt die Logik ohne GPU testbar und entspricht der freigegebenen Vorschau.
 */

type RGB = readonly [number, number, number];
const rgb = (r: number, g: number, b: number): RGB => [r / 255, g / 255, b / 255];
const BASE = rgb(157, 158, 152);
const ACCENT = rgb(167, 135, 246);
const ACCENT_LIGHT = rgb(206, 192, 250);
const INK = rgb(236, 236, 232);
const GRID_BACK = rgb(90, 92, 84);
const GRID_FRONT = rgb(120, 122, 114);

/** Form eines Punkts im Shader. */
export const SHAPE = { square: 0, disc: 1, glow: 2, ring: 3 } as const;

export class DotLayer {
  readonly pos: Float32Array;
  readonly color: Float32Array;
  readonly size: Float32Array;
  readonly shape: Float32Array;
  count = 0;
  constructor(readonly capacity: number) {
    this.pos = new Float32Array(capacity * 3);
    this.color = new Float32Array(capacity * 4);
    this.size = new Float32Array(capacity);
    this.shape = new Float32Array(capacity);
  }
  push(x: number, y: number, c: RGB, alpha: number, size: number, shape: number) {
    if (this.count >= this.capacity) return;
    const i = this.count++;
    this.pos[i * 3] = x;
    this.pos[i * 3 + 1] = y;
    this.pos[i * 3 + 2] = 0;
    this.color[i * 4] = c[0];
    this.color[i * 4 + 1] = c[1];
    this.color[i * 4 + 2] = c[2];
    this.color[i * 4 + 3] = Math.min(1, alpha);
    this.size[i] = size;
    this.shape[i] = shape;
  }
}

export class LineLayer {
  readonly pos: Float32Array;
  readonly color: Float32Array;
  /** Anzahl Endpunkte (zwei je Strecke). */
  count = 0;
  constructor(readonly capacity: number) {
    this.pos = new Float32Array(capacity * 2 * 3);
    this.color = new Float32Array(capacity * 2 * 4);
  }
  segment(x1: number, y1: number, x2: number, y2: number, c: RGB, alpha: number) {
    if (this.count / 2 >= this.capacity) return;
    for (const [x, y] of [
      [x1, y1],
      [x2, y2],
    ]) {
      const i = this.count++;
      this.pos[i * 3] = x;
      this.pos[i * 3 + 1] = y;
      this.pos[i * 3 + 2] = 0;
      this.color[i * 4] = c[0];
      this.color[i * 4 + 1] = c[1];
      this.color[i * 4 + 2] = c[2];
      this.color[i * 4 + 3] = Math.min(1, alpha);
    }
  }
}

export interface Layers {
  /** Hinterer Ring und Gitter (unter den Punkten). */
  back: LineLayer;
  /** Oberflächenpunkte. */
  dots: DotLayer;
  /** Vorderer Ring (über den Punkten). */
  front: LineLayer;
  /** Bögen, Ringpunkt, Schweif, Leuchten. */
  fx: DotLayer;
}

export interface FrameInput {
  width: number;
  height: number;
  mobile: boolean;
  reduced: boolean;
  /** Zeit in Sekunden und Abstand zum letzten Bild. */
  t: number;
  dt: number;
  state: OrbState;
  yaw: number;
  tilt: number;
  /** Aufbau der Kugel 0..1 (Seitenaufbau, #4); 1 = fertig. */
  intro: number;
  /** Wie weit der Ring gezeichnet ist 0..1. */
  ring: number;
  /** Zusätzliches Aufleuchten 0..1. */
  flash: number;
  /** Mausposition in Pixeln oder null (Touch, außerhalb). */
  pointer: { x: number; y: number } | null;
  /** Zielwinkel für den Ringpunkt (Arbeitsweise, #6); sonst läuft er frei. */
  dotTarget?: number;
}

export interface FrameResult {
  cx: number;
  cy: number;
  radius: number;
  /** Deckkraft der Atmosphäre. */
  atmosphere: number;
}

interface Arc {
  a: Vec3;
  b: Vec3;
  t: number;
}

const ARC_LIFE = 3.2;
const HOVER_RADIUS = 95;

export function layerCapacity(n: number) {
  return { back: 13 * 72 + 2 * 181 + 8, dots: n, front: 2 * 181 + 8, fx: 1800 };
}

export function createLayers(n: number): Layers {
  const c = layerCapacity(n);
  return { back: new LineLayer(c.back), dots: new DotLayer(c.dots), front: new LineLayer(c.front), fx: new DotLayer(c.fx) };
}

export class OrbScene {
  readonly sphere: Sphere;
  /** Bei niedriger Bildrate wird nur jeder zweite Punkt gezeichnet. */
  half = false;
  private readonly scatter: Float32Array;
  private readonly delay: Float32Array;
  private arcs: Arc[] = [];
  private nextArc = 2.6;
  private dotAngle = 0;
  private readonly rand: () => number;

  constructor(n: number, seed = 1) {
    this.sphere = fibonacciSphere(n);
    this.rand = mulberry32(seed);
    this.scatter = new Float32Array(n * 2);
    this.delay = new Float32Array(n);
    for (let i = 0; i < n; i++) {
      const a = this.rand() * Math.PI * 2;
      const d = 1.5 + this.rand() * 2.4;
      this.scatter[i * 2] = Math.cos(a) * d;
      this.scatter[i * 2 + 1] = Math.sin(a) * d;
      this.delay[i] = this.rand() * 0.35;
    }
  }

  get arcCount() {
    return this.arcs.length;
  }

  /** Schreibt ein Bild in `out`. Gibt null zurück, wenn die Kugel ganz außerhalb liegt. */
  draw(f: FrameInput, out: Layers): FrameResult | null {
    out.back.count = 0;
    out.front.count = 0;
    out.dots.count = 0;
    out.fx.count = 0;

    const { width: W, height: H, state: st, mobile } = f;
    const R = st.size * Math.min(H * 0.42, W * (mobile ? 0.55 : 0.5));
    const cx = (mobile ? 0.5 + (st.x - 0.5) * 0.35 : st.x) * W;
    const cy = st.y * H;
    const B = Math.min(1.4, st.brightness * (mobile ? 0.4 : 1) + f.flash * 0.4);
    this.updateArcs(f);
    if (cy - R * 1.5 > H || B <= 0.001) return null;

    const sx = (x: number) => cx + x * R;
    const sy = (y: number) => cy - y * R;
    const proj = (x: number, y: number, z: number) => rotate(x, y, z, f.yaw, f.tilt);

    // Ringe hinten
    this.ring(out.back, RING, 0.3 * B, false, f.ring, sx, sy);
    if (st.ring2 > 0.01) this.ring(out.back, RING2, 0.22 * st.ring2 * B, false, 1, sx, sy);

    // Gitter: Längen- und Breitenkreise, Vorderseite heller
    const gridA = Math.max(0, (f.intro - 0.4) / 0.6);
    if (gridA > 0) {
      const circle = (pt: (a: number) => Vec3) => {
        let prev: Vec3 | null = null;
        for (let k = 0; k <= 72; k++) {
          const p = pt((k / 72) * Math.PI * 2);
          const q = proj(p[0], p[1], p[2]);
          if (prev) {
            const front = q[2] + prev[2] > 0;
            out.back.segment(
              sx(prev[0]),
              sy(prev[1]),
              sx(q[0]),
              sy(q[1]),
              front ? GRID_FRONT : GRID_BACK,
              (front ? 0.32 : 0.14) * gridA * B,
            );
          }
          prev = q;
        }
      };
      for (let m = 0; m < 8; m++) {
        const lo = (m / 8) * Math.PI;
        const cl = Math.cos(lo);
        const sl = Math.sin(lo);
        circle((a) => [Math.cos(a) * cl, Math.sin(a), Math.cos(a) * sl]);
      }
      for (const deg of [-60, -30, 0, 30, 60]) {
        const ph = (deg * Math.PI) / 180;
        const cp = Math.cos(ph);
        const sp = Math.sin(ph);
        circle((a) => [Math.cos(a) * cp, sp, Math.sin(a) * cp]);
      }
    }

    // Punkte: Land größer und heller, Lichtband, Maus hebt Punkte an
    const { pos, land, n } = this.sphere;
    const band = f.reduced ? 9 : Math.sin(f.t * 0.35) * 1.15;
    const ps = mobile ? 1.3 : 1.6;
    const hover = f.pointer && !mobile ? HOVER_RADIUS : 0;
    const step = this.half ? 2 : 1;
    for (let i = 0; i < n; i += step) {
      const q = proj(pos[i * 3], pos[i * 3 + 1], pos[i * 3 + 2]);
      let e = (f.intro - this.delay[i]) / 0.65;
      e = e < 0 ? 0 : e > 1 ? 1 : 1 - Math.pow(1 - e, 3);
      const ox = this.scatter[i * 2];
      const oy = this.scatter[i * 2 + 1];
      let X = sx(ox + (q[0] - ox) * e);
      let Y = sy(oy + (q[1] - oy) * e);
      const isL = isLand(land[i]);
      let a = (q[2] > 0 ? 0.14 + 0.66 * q[2] : 0.05 + 0.06 * (1 + q[2])) * B * (0.25 + 0.75 * e) * (isL ? 1.25 : 0.3);
      if (q[2] > 0 && Math.abs(pos[i * 3 + 1] - band) < 0.05) a += 0.35 * B;
      let hot = 0;
      if (hover && f.pointer && q[2] > 0) {
        const d = Math.hypot(X - f.pointer.x, Y - f.pointer.y);
        if (d < hover) {
          hot = 1 - d / hover;
          const lift = hot * 7;
          X += ((X - cx) / R) * lift;
          Y += ((Y - cy) / R) * lift;
        }
      }
      if (a < 0.01) continue;
      const s = isL ? ps * 1.35 : ps * 0.75;
      if (hot > 0.15) out.dots.push(X, Y, ACCENT, a + hot, s + hot * 1.6, SHAPE.square);
      else out.dots.push(X, Y, BASE, a, s, SHAPE.square);
    }

    // Verbindungsbögen
    for (const o of this.arcs) {
      const head = Math.min(1, o.t / 1.4);
      const tail = Math.max(0, (o.t - 1.2) / 1.6);
      const pa = proj(o.a[0], o.a[1], o.a[2]);
      const pb = proj(o.b[0], o.b[1], o.b[2]);
      const samples = Math.min(260, Math.max(40, Math.ceil(Math.hypot(pa[0] - pb[0], pa[1] - pb[1]) * R * 1.6)));
      let last: Vec3 | null = null;
      for (let k = 0; k <= samples; k++) {
        const u = tail + ((head - tail) * k) / samples;
        const v = arcPoint(o.a, o.b, u);
        const q = proj(v[0], v[1], v[2]);
        const c: RGB = [
          ACCENT[0] + (ACCENT_LIGHT[0] - ACCENT[0]) * u,
          ACCENT[1] + (ACCENT_LIGHT[1] - ACCENT[1]) * u,
          ACCENT[2] + (ACCENT_LIGHT[2] - ACCENT[2]) * u,
        ];
        out.fx.push(sx(q[0]), sy(q[1]), c, (q[2] > -0.15 ? 0.85 : 0.18) * B * (k / samples), 1.8, SHAPE.disc);
        last = q;
      }
      if (head < 1 && last && last[2] > -0.15) out.fx.push(sx(last[0]), sy(last[1]), INK, 1, 4.8, SHAPE.disc);
      for (const [end, start] of [
        [pa, 0],
        [pb, 1.2],
      ] as const) {
        const age = o.t - start;
        if (age < 0 || age > 1 || end[2] < 0) continue;
        out.fx.push(sx(end[0]), sy(end[1]), ACCENT, (1 - age) * 0.8 * B, 2 * (2 + age * 14), SHAPE.ring);
      }
    }

    // Ringe vorn
    this.ring(out.front, RING, 0.95 * Math.min(1, B), true, f.ring, sx, sy);
    if (st.ring2 > 0.01) this.ring(out.front, RING2, 0.5 * st.ring2 * B, true, 1, sx, sy);

    // Ringpunkt mit Kometenschweif und Leuchten
    if (f.ring >= 1) {
      const want = f.dotTarget ?? (f.reduced ? 0.6 : f.t * 0.35);
      const d = ((((want - this.dotAngle + Math.PI) % (2 * Math.PI)) + 2 * Math.PI) % (2 * Math.PI)) - Math.PI;
      this.dotAngle += f.dotTarget !== undefined || Math.abs(d) > 0.05 ? d * (f.reduced ? 1 : 0.12) : d;
      const ringAt = (a: number) => ringPoint(a, RING.radius, RING.tilt, RING.roll);
      if (!f.reduced) {
        for (let k = 1; k <= 18; k++) {
          const p = ringAt(this.dotAngle - k * 0.022);
          if (p[2] < 0 && Math.hypot(p[0], p[1]) < 1) continue;
          out.fx.push(sx(p[0]), sy(p[1]), ACCENT, (1 - k / 18) * 0.7, 6.4 * (1 - k / 22), SHAPE.disc);
        }
      }
      const p = ringAt(this.dotAngle);
      out.fx.push(sx(p[0]), sy(p[1]), ACCENT, 0.6, 52, SHAPE.glow);
      out.fx.push(sx(p[0]), sy(p[1]), INK, 1, 9, SHAPE.disc);
    }

    return { cx, cy, radius: R, atmosphere: f.intro > 0.3 ? 0.11 * B * Math.min(1, f.intro) : 0 };
  }

  private updateArcs(f: FrameInput) {
    if (f.reduced || f.intro < 1 || f.state.brightness * (f.mobile ? 0.4 : 1) <= 0.35) {
      this.arcs = this.arcs.filter((o) => (o.t += f.dt) < ARC_LIFE);
      return;
    }
    this.nextArc -= f.dt;
    const max = f.mobile ? 2 : 4;
    if (this.nextArc <= 0 && this.arcs.length < max) {
      const pair = pickArc(this.sphere, { yaw: f.yaw, tilt: f.tilt }, this.rand);
      if (pair) {
        const v = (i: number): Vec3 => [this.sphere.pos[i * 3], this.sphere.pos[i * 3 + 1], this.sphere.pos[i * 3 + 2]];
        this.arcs.push({ a: v(pair[0]), b: v(pair[1]), t: 0 });
      }
      this.nextArc = 0.7 + this.rand() * 0.9;
    }
    this.arcs = this.arcs.filter((o) => (o.t += f.dt) < ARC_LIFE);
  }

  private ring(
    layer: LineLayer,
    r: { radius: number; tilt: number; roll: number },
    alpha: number,
    front: boolean,
    progress: number,
    sx: (x: number) => number,
    sy: (y: number) => number,
  ) {
    if (alpha <= 0.001 || progress <= 0) return;
    const n = 180;
    const end = Math.max(1, Math.floor(n * Math.min(1, progress)));
    let prev: Vec3 | null = null;
    for (let k = 0; k <= end; k++) {
      const p = ringPoint((k / n) * Math.PI * 2 + 1.2, r.radius, r.tilt, r.roll);
      if (p[2] >= 0 !== front) {
        prev = null;
        continue;
      }
      if (prev) layer.segment(sx(prev[0]), sy(prev[1]), sx(p[0]), sy(p[1]), ACCENT, alpha);
      prev = p;
    }
  }
}
