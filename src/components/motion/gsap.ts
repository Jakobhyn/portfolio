"use client";

import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

// Einmal registrieren; alle Bewegungs-Bausteine importieren gsap von hier.
// Ohne matchMedia (z. B. jsdom in Tests) bleibt ScrollTrigger unregistriert; Bewegung ist dann ohnehin aus.
if (typeof window !== "undefined" && typeof window.matchMedia === "function") gsap.registerPlugin(ScrollTrigger, useGSAP);

export { gsap, ScrollTrigger, useGSAP };

/** true, wenn das Skript Bewegung erlaubt (Klasse `js-motion`, gesetzt vor dem ersten Bild). */
export function motionAllowed(): boolean {
  return typeof document !== "undefined" && document.documentElement.classList.contains("js-motion");
}
