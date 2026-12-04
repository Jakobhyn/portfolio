"use client";

import { useEffect, useRef } from "react";
import {
  BufferAttribute,
  BufferGeometry,
  LineSegments,
  Mesh,
  NormalBlending,
  OrthographicCamera,
  PlaneGeometry,
  Points,
  Scene,
  ShaderMaterial,
  WebGLRenderer,
} from "three";
import { SPIN_FRICTION, stepInertia } from "./inertia";
import { orbIntro } from "./intro";
import { createLayers, OrbScene, type DotLayer, type Layers, type LineLayer } from "./scene";
import { buildKeys, ORB_STATES, stateAt, type OrbKey, type OrbState } from "./states";

/**
 * Die Begleiter-Kugel als ein einziger WebGL-Canvas. Die Szene rechnet jedes Bild
 * in Pixeln (siehe scene.ts), hier wird nur hochgeladen und gezeichnet.
 * Bei reduzierter Bewegung entsteht ein einziges stehendes Bild.
 */

const DOT_VERT = /* glsl */ `
  attribute vec4 color;
  attribute float size;
  attribute float shape;
  uniform float uDpr;
  varying vec4 vColor;
  varying float vShape;
  varying float vSize;
  void main() {
    vColor = color;
    vShape = shape;
    vSize = size * uDpr;
    gl_PointSize = vSize;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;
const DOT_FRAG = /* glsl */ `
  varying vec4 vColor;
  varying float vShape;
  varying float vSize;
  void main() {
    vec2 c = gl_PointCoord * 2.0 - 1.0;
    float r = length(c);
    float a = vColor.a;
    if (vShape > 2.5) {
      float w = 2.0 / max(vSize, 1.0);
      a *= 1.0 - smoothstep(0.0, w * 1.5, abs(r - (1.0 - w)));
    } else if (vShape > 1.5) {
      a *= clamp(1.0 - r, 0.0, 1.0);
    } else if (vShape > 0.5) {
      a *= 1.0 - smoothstep(1.0 - 2.0 / max(vSize, 1.0), 1.0, r);
    }
    if (a <= 0.002) discard;
    gl_FragColor = vec4(vColor.rgb, a);
  }
`;
const LINE_VERT = /* glsl */ `
  attribute vec4 color;
  varying vec4 vColor;
  void main() {
    vColor = color;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;
const LINE_FRAG = /* glsl */ `
  varying vec4 vColor;
  void main() { gl_FragColor = vColor; }
`;
// Weicher Lila-Schein am Kugelrand (0 bei 0.9 R, Spitze knapp hinter dem Rand, 0 bei 1.32 R).
const ATM_VERT = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;
const ATM_FRAG = /* glsl */ `
  uniform float uAlpha;
  varying vec2 vUv;
  void main() {
    float r = length(vUv * 2.0 - 1.0) * 1.4;
    float peak = 0.9 + 0.18 * 0.42;
    float a = r < 0.9 ? 0.0 : r < peak ? (r - 0.9) / (peak - 0.9) : clamp((1.32 - r) / (1.32 - peak), 0.0, 1.0);
    gl_FragColor = vec4(0.655, 0.529, 0.965, a * uAlpha);
  }
`;

function material(vertexShader: string, fragmentShader: string, uniforms: Record<string, { value: unknown }> = {}) {
  return new ShaderMaterial({
    vertexShader,
    fragmentShader,
    uniforms,
    transparent: true,
    depthTest: false,
    depthWrite: false,
    blending: NormalBlending,
  });
}

function dotGeometry(layer: DotLayer) {
  const g = new BufferGeometry();
  g.setAttribute("position", new BufferAttribute(layer.pos, 3));
  g.setAttribute("color", new BufferAttribute(layer.color, 4));
  g.setAttribute("size", new BufferAttribute(layer.size, 1));
  g.setAttribute("shape", new BufferAttribute(layer.shape, 1));
  return g;
}

function lineGeometry(layer: LineLayer) {
  const g = new BufferGeometry();
  g.setAttribute("position", new BufferAttribute(layer.pos, 3));
  g.setAttribute("color", new BufferAttribute(layer.color, 4));
  return g;
}

function upload(g: BufferGeometry, count: number) {
  for (const name of Object.keys(g.attributes)) {
    const attr = g.attributes[name] as BufferAttribute;
    attr.clearUpdateRanges();
    attr.addUpdateRange(0, count * attr.itemSize);
    attr.needsUpdate = true;
  }
  g.setDrawRange(0, count);
}

export function OrbCanvas({ onReady, reduced }: { onReady?: () => void; reduced: boolean }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const readyRef = useRef(onReady);

  useEffect(() => {
    readyRef.current = onReady;
  }, [onReady]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const renderer = new WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: "high-performance" });
    renderer.setClearColor(0x000000, 0);
    const camera = new OrthographicCamera(0, 1, 0, 1, -10, 10);
    const three = new Scene();

    const finePointer = window.matchMedia("(pointer: fine)").matches;
    let W = 0;
    let H = 0;
    let mobile = window.innerWidth < 768;
    let orb = new OrbScene(mobile ? 1000 : 2400);
    let layers: Layers = createLayers(orb.sphere.n);

    const dotUniforms = { uDpr: { value: 1 } };
    const atmMat = material(ATM_VERT, ATM_FRAG, { uAlpha: { value: 0 } });
    const atm = new Mesh(new PlaneGeometry(1, 1), atmMat);
    const lineMat = material(LINE_VERT, LINE_FRAG);
    const dotMat = material(DOT_VERT, DOT_FRAG, dotUniforms);
    let objects: { back: LineSegments; dots: Points; front: LineSegments; fx: Points };

    const buildObjects = () => {
      if (objects) {
        for (const o of Object.values(objects)) {
          three.remove(o);
          o.geometry.dispose();
        }
      }
      objects = {
        back: new LineSegments(lineGeometry(layers.back), lineMat),
        dots: new Points(dotGeometry(layers.dots), dotMat),
        front: new LineSegments(lineGeometry(layers.front), lineMat),
        fx: new Points(dotGeometry(layers.fx), dotMat),
      };
      [atm, objects.back, objects.dots, objects.front, objects.fx].forEach((o, i) => {
        o.renderOrder = i;
        o.frustumCulled = false;
        three.add(o);
      });
    };
    buildObjects();

    // Zustand aus der Scrollposition: Haltepunkte aus allen [data-orb]-Abschnitten.
    let keys = buildKeys([], 1);
    const computeKeys = () => {
      const sections = [...document.querySelectorAll<HTMLElement>("[data-orb]")].map((el) => {
        const r = el.getBoundingClientRect();
        return { top: r.top + window.scrollY, bottom: r.bottom + window.scrollY, key: el.dataset.orb as OrbKey };
      });
      keys = buildKeys(
        sections.filter((s) => s.key in ORB_STATES),
        H,
      );
    };

    const resize = () => {
      W = window.innerWidth;
      H = window.innerHeight;
      const dpr = Math.min(window.devicePixelRatio || 1, W < 768 ? 1.5 : 2);
      renderer.setPixelRatio(dpr);
      renderer.setSize(W, H, false);
      dotUniforms.uDpr.value = dpr;
      camera.right = W;
      camera.bottom = H;
      camera.updateProjectionMatrix();
      const m = W < 768;
      if (m !== mobile) {
        mobile = m;
        orb = new OrbScene(mobile ? 1000 : 2400);
        layers = createLayers(orb.sphere.n);
        buildObjects();
      }
      computeKeys();
    };

    // Maus: Punkte heben sich, Kugel lässt sich ziehen (nur feiner Zeiger, nicht bei reduzierter Bewegung).
    const interactive = finePointer && !reduced;
    const mouse = { x: 0, y: 0, tx: 0, ty: 0 };
    let pointer: { x: number; y: number } | null = null;
    let geo = { cx: -1e4, cy: -1e4, R: 0 };
    let drag: { x: number; y: number; tilt: number } | null = null;
    let dragTilt = 0;
    let spin = 0;
    let spinV = 0;
    const overGlobe = (e: PointerEvent) =>
      Math.hypot(e.clientX - geo.cx, e.clientY - geo.cy) < geo.R * 1.05 &&
      !(e.target instanceof Element && e.target.closest("a,button,input,textarea,select,[role=button]"));
    const setCursor = (c: string) => {
      document.body.style.cursor = c;
    };
    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      mouse.tx = e.clientX / W - 0.5;
      mouse.ty = e.clientY / H - 0.5;
      pointer = { x: e.clientX, y: e.clientY };
      const over = overGlobe(e);
      if (drag) {
        const dx = e.clientX - drag.x;
        const dy = e.clientY - drag.y;
        drag.x = e.clientX;
        drag.y = e.clientY;
        spin += dx * 0.006;
        spinV = dx * 0.006;
        drag.tilt = Math.max(-0.5, Math.min(0.5, drag.tilt + dy * 0.004));
      }
      setCursor(drag ? "grabbing" : over ? "grab" : "");
    };
    const onDown = (e: PointerEvent) => {
      if (e.pointerType === "mouse" && e.button === 0 && overGlobe(e)) {
        drag = { x: e.clientX, y: e.clientY, tilt: dragTilt };
        setCursor("grabbing");
        e.preventDefault();
      }
    };
    const onUp = () => {
      if (!drag) return;
      dragTilt = drag.tilt;
      drag = null;
      setCursor("");
    };
    const onLeave = () => {
      pointer = null;
    };
    if (interactive) {
      window.addEventListener("pointermove", onMove);
      window.addEventListener("pointerdown", onDown);
      window.addEventListener("pointerup", onUp);
      document.documentElement.addEventListener("pointerleave", onLeave);
    }

    const cur: OrbState = { ...ORB_STATES.hero };
    let lastScroll = window.scrollY;
    let last = 0;
    let fpsTime = 0;
    let fpsFrames = 0;
    let raf = 0;
    let readySent = false;

    const render = (t: number, dt: number) => {
      const target = stateAt(keys, window.scrollY);
      if (reduced) Object.assign(cur, ORB_STATES.hero);
      else {
        const k = 1 - Math.pow(0.0001, dt);
        for (const f of Object.keys(cur) as (keyof OrbState)[]) cur[f] += (target[f] - cur[f]) * k;
        mouse.x += (mouse.tx - mouse.x) * 0.05;
        mouse.y += (mouse.ty - mouse.y) * 0.05;
        const dy = window.scrollY - lastScroll;
        lastScroll = window.scrollY;
        if (!drag) {
          spinV = stepInertia(spinV, dt, SPIN_FRICTION);
          spin += spinV * dt * 60;
        }
        spin += dt * 0.09 + dy * 0.0011;
      }
      const yaw = reduced ? 0.6 : spin + mouse.x * 0.3;
      const tilt = reduced ? 0.28 : 0.28 + mouse.y * 0.2 + (drag ? drag.tilt : dragTilt);
      const res = orb.draw(
        {
          width: W,
          height: H,
          mobile,
          reduced,
          t,
          dt,
          state: cur,
          yaw,
          tilt,
          intro: reduced ? 1 : orbIntro.intro,
          ring: reduced ? 1 : orbIntro.ring,
          flash: reduced ? 0 : orbIntro.flash,
          pointer: interactive ? pointer : null,
        },
        layers,
      );
      if (res) {
        geo = { cx: res.cx, cy: res.cy, R: res.radius };
        const size = res.radius * 2.8;
        atm.position.set(res.cx, res.cy, 0);
        atm.scale.set(size, size, 1);
        atmMat.uniforms.uAlpha.value = res.atmosphere;
      } else {
        geo = { cx: -1e4, cy: -1e4, R: 0 };
        atmMat.uniforms.uAlpha.value = 0;
      }
      upload(objects.back.geometry, layers.back.count);
      upload(objects.dots.geometry, layers.dots.count);
      upload(objects.front.geometry, layers.front.count);
      upload(objects.fx.geometry, layers.fx.count);
      renderer.render(three, camera);
      if (!readySent) {
        readySent = true;
        readyRef.current?.();
      }
    };

    const frame = (ms: number) => {
      const t = ms / 1000;
      const dt = last ? Math.min(0.05, t - last) : 1 / 60;
      last = t;
      // Fällt die Bildrate 2 s lang unter 40 fps, wird nur jeder zweite Punkt gezeichnet.
      fpsTime += dt;
      fpsFrames++;
      if (fpsTime >= 2) {
        if (fpsFrames / fpsTime < 40) orb.half = true;
        fpsTime = 0;
        fpsFrames = 0;
      }
      render(t, dt);
      raf = requestAnimationFrame(frame);
    };

    const start = () => {
      if (reduced || raf) return;
      last = 0;
      raf = requestAnimationFrame(frame);
    };
    const stop = () => {
      cancelAnimationFrame(raf);
      raf = 0;
    };
    const onVisibility = () => (document.hidden ? stop() : start());
    const onResize = () => {
      resize();
      if (reduced) render(0, 0);
    };

    resize();
    const ro = new ResizeObserver(() => computeKeys());
    ro.observe(document.body);
    window.addEventListener("resize", onResize);
    document.addEventListener("visibilitychange", onVisibility);
    if (reduced) render(0, 0);
    else start();

    return () => {
      stop();
      ro.disconnect();
      window.removeEventListener("resize", onResize);
      document.removeEventListener("visibilitychange", onVisibility);
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerdown", onDown);
      window.removeEventListener("pointerup", onUp);
      document.documentElement.removeEventListener("pointerleave", onLeave);
      setCursor("");
      for (const o of Object.values(objects)) o.geometry.dispose();
      atm.geometry.dispose();
      [atmMat, lineMat, dotMat].forEach((m) => m.dispose());
      renderer.dispose();
    };
  }, [reduced]);

  return <canvas ref={canvasRef} className="block h-full w-full" />;
}
