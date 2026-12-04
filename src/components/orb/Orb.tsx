"use client";

import dynamic from "next/dynamic";
import { useCallback, useEffect, useState } from "react";
import { motionAllowed } from "../motion/gsap";
import { useReducedMotion } from "../motion/useReducedMotion";
import { OrbFallback } from "./OrbFallback";

// three.js nur im Browser und erst bei Bedarf laden.
const OrbCanvas = dynamic(() => import("./OrbCanvas").then((m) => m.OrbCanvas), { ssr: false });

/** true, wenn der Browser einen WebGL-Kontext anlegen kann. */
export function hasWebGL(): boolean {
  try {
    const canvas = document.createElement("canvas");
    return !!(canvas.getContext("webgl2") || canvas.getContext("webgl"));
  } catch {
    return false;
  }
}

/**
 * Die Begleiter-Kugel hinter der ganzen Seite (Bewegungs-Drehbuch, Abschnitt 3).
 *
 * - Ohne JavaScript, ohne WebGL und bis zum ersten 3D-Bild: das SVG im Startbereich.
 * - Mit Bewegung: fixierter Canvas, der von Abschnitt zu Abschnitt wandert
 *   (Abschnitte tragen `data-orb="<Zustand>"`).
 * - Bei reduzierter Bewegung: ein stehendes Bild nur im Startbereich.
 */
export function Orb() {
  const reduced = useReducedMotion();
  const [webgl, setWebgl] = useState(false);
  const [companion, setCompanion] = useState(false);
  const [ready, setReady] = useState(false);
  const onReady = useCallback(() => setReady(true), []);

  useEffect(() => {
    // Einmalige Prüfung nach dem Mounten; auf dem Server gibt es weder WebGL noch Klassen am <html>.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setWebgl(hasWebGL());
  }, []);

  useEffect(() => {
    // Nur die 3D-Kugel begleitet; das SVG bleibt immer im Startbereich.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setCompanion(webgl && !reduced && motionAllowed());
  }, [webgl, reduced]);

  return (
    <div
      aria-hidden="true"
      data-testid="orb"
      className={`pointer-events-none -z-10 overflow-hidden ${
        companion ? "fixed inset-0" : "absolute inset-x-0 top-0 h-svh"
      }`}
    >
      <OrbFallback
        className={`absolute left-[57%] top-1/2 aspect-square w-[min(133.5svh,158.9vw)] -translate-x-1/2 -translate-y-1/2 opacity-40 transition-opacity duration-700 md:left-[70%] md:opacity-100 ${
          ready ? "!opacity-0" : ""
        }`}
      />
      {webgl && (
        <div
          data-testid="orb-canvas"
          className={`absolute inset-0 transition-opacity duration-700 ${ready ? "opacity-100" : "opacity-0"}`}
        >
          <OrbCanvas onReady={onReady} reduced={reduced} />
        </div>
      )}
    </div>
  );
}
