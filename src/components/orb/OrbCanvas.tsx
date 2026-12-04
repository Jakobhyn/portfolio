"use client";

import { useEffect, useRef } from "react";
import {
  BufferGeometry,
  Color,
  Group,
  Line,
  LineBasicMaterial,
  Mesh,
  MeshBasicMaterial,
  PerspectiveCamera,
  Scene,
  SphereGeometry,
  Vector3,
  WebGLRenderer,
} from "three";
import { useReducedMotion } from "../motion/useReducedMotion";

const GRID = new Color("#3a3b36");
const ACCENT = new Color("#a787f6");
const DOT = new Color("#ecece8");

/** Kreis mit Radius r in der XY-Ebene als Punktliste. */
function circle(r: number, segments = 160): Vector3[] {
  return Array.from({ length: segments + 1 }, (_, i) => {
    const a = (i / segments) * Math.PI * 2;
    return new Vector3(Math.cos(a) * r, Math.sin(a) * r, 0);
  });
}

function lineFrom(points: Vector3[], material: LineBasicMaterial) {
  return new Line(new BufferGeometry().setFromPoints(points), material);
}

/** Bildausschnitt wie OrbFallback: Kugelradius = 380/1150 der Breite. */
const RADIUS_SHARE = 380 / 1150;
const FOV = 30;
const RING_RADIUS = 520 / 380;
const RING_TILT_X = Math.asin(150 / 520); // ergibt die Ellipse 520×150 aus Entwurf D
// SVG rotate(-18) dreht gegen den Uhrzeigersinn; in three.js (y nach oben) ist das +18°.
const RING_TILT_Z = (18 * Math.PI) / 180;

/** Linien-Kugel mit Orbit-Ring (three.js). Dreht sich langsam, Scrollen dreht leicht mit. */
export function OrbCanvas({ onReady }: { onReady?: () => void }) {
  const host = useRef<HTMLDivElement>(null);
  const reduced = useReducedMotion();
  const onReadyRef = useRef(onReady);

  useEffect(() => {
    onReadyRef.current = onReady;
  }, [onReady]);

  useEffect(() => {
    const el = host.current;
    if (!el) return;

    let renderer: WebGLRenderer;
    try {
      renderer = new WebGLRenderer({ antialias: true, alpha: true, powerPreference: "low-power" });
    } catch {
      return; // WebGL doch nicht verfügbar: das SVG bleibt sichtbar.
    }
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setClearColor(0x000000, 0);
    el.appendChild(renderer.domElement);
    renderer.domElement.style.display = "block";

    const scene = new Scene();
    const camera = new PerspectiveCamera(FOV, 1, 0.1, 50);
    // Abstand so, dass der Kugelradius RADIUS_SHARE der Breite einnimmt.
    camera.position.z = 1 / (2 * RADIUS_SHARE * Math.tan((FOV / 2) * (Math.PI / 180)));

    const gridMat = new LineBasicMaterial({ color: GRID, transparent: true, opacity: 0.95 });
    const globe = new Group();
    // Längenkreise: ein Großkreis, um die Y-Achse gedreht.
    for (let i = 0; i < 8; i++) {
      const meridian = lineFrom(circle(1), gridMat);
      meridian.rotation.y = (i / 8) * Math.PI;
      globe.add(meridian);
    }
    // Breitenkreise.
    for (const lat of [-60, -30, 0, 30, 60]) {
      const phi = (lat * Math.PI) / 180;
      const ring = lineFrom(circle(Math.cos(phi)), gridMat);
      ring.rotation.x = Math.PI / 2;
      ring.position.y = Math.sin(phi);
      globe.add(ring);
    }
    globe.rotation.x = 0.18;
    scene.add(globe);

    // Ring: Kreis in der XY-Ebene, um X gekippt (wirkt dann flach elliptisch),
    // danach als Ganzes um Z geneigt.
    const orbit = new Group();
    orbit.add(lineFrom(circle(RING_RADIUS, 240), new LineBasicMaterial({ color: ACCENT })));
    const dot = new Mesh(new SphereGeometry(0.018, 16, 16), new MeshBasicMaterial({ color: DOT }));
    orbit.add(dot);
    orbit.rotation.x = Math.PI / 2 - RING_TILT_X;
    const ringHolder = new Group();
    ringHolder.add(orbit);
    ringHolder.rotation.z = RING_TILT_Z;
    scene.add(ringHolder);

    const resize = () => {
      const { clientWidth: w, clientHeight: h } = el;
      if (!w || !h) return;
      renderer.setSize(w, h, false);
      renderer.domElement.style.width = `${w}px`;
      renderer.domElement.style.height = `${h}px`;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      // Ohne Dauer-Animation das Bild nach einer Größenänderung neu zeichnen.
      if (reduced) renderer.render(scene, camera);
    };
    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(el);

    let visible = true;
    const io = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
    });
    io.observe(el);

    let frame = 0;
    let first = true;
    const start = performance.now();
    const draw = (now: number) => {
      const t = (now - start) / 1000;
      const scroll = window.scrollY;
      globe.rotation.y = (reduced ? 0 : t * 0.08) + scroll * 0.0012;
      const angle = (reduced ? 0.6 : t * 0.35) + scroll * 0.002;
      dot.position.set(Math.cos(angle) * RING_RADIUS, Math.sin(angle) * RING_RADIUS, 0);
      renderer.render(scene, camera);
      if (first) {
        first = false;
        onReadyRef.current?.();
      }
    };

    if (reduced) {
      // Kein Dauer-Animieren: nur bei Größenänderung bzw. Scrollen neu zeichnen.
      const redraw = () => draw(start);
      redraw();
      window.addEventListener("scroll", redraw, { passive: true });
      return () => {
        window.removeEventListener("scroll", redraw);
        cleanup();
      };
    }

    const loop = (now: number) => {
      if (visible) draw(now);
      frame = requestAnimationFrame(loop);
    };
    frame = requestAnimationFrame(loop);

    function cleanup() {
      cancelAnimationFrame(frame);
      ro.disconnect();
      io.disconnect();
      scene.traverse((obj) => {
        if (obj instanceof Line || obj instanceof Mesh) {
          obj.geometry.dispose();
          (obj.material as LineBasicMaterial | MeshBasicMaterial).dispose();
        }
      });
      renderer.dispose();
      renderer.domElement.remove();
    }
    return cleanup;
  }, [reduced]);

  return <div ref={host} className="h-full w-full" />;
}
