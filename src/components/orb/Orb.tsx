"use client";

import dynamic from "next/dynamic";
import { useEffect, useState } from "react";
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
 * Die Kugel im Startbereich. Zuerst (und ohne JS/WebGL dauerhaft) das SVG;
 * sobald die 3D-Kugel ihr erstes Bild gezeichnet hat, wird sie eingeblendet.
 * `className` muss eine Positionierung enthalten (Standard: relative).
 */
export function Orb({ className = "relative" }: { className?: string }) {
  const [webgl, setWebgl] = useState(false);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    // Einmalige Prüfung nach dem Mounten; auf dem Server gibt es kein WebGL.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setWebgl(hasWebGL());
  }, []);

  return (
    <div aria-hidden="true" className={`pointer-events-none ${className}`}>
      <OrbFallback
        className={`absolute inset-0 h-full w-full transition-opacity duration-700 ${ready ? "opacity-0" : "opacity-100"}`}
      />
      {webgl && (
        <div
          data-testid="orb-canvas"
          className={`absolute inset-0 transition-opacity duration-700 ${ready ? "opacity-100" : "opacity-0"}`}
        >
          <OrbCanvas onReady={() => setReady(true)} />
        </div>
      )}
    </div>
  );
}
