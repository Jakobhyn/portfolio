"use client";

import Lenis from "lenis";
import { createContext, useContext, useEffect, useState } from "react";
import { tokens } from "./tokens";
import { gsap, motionAllowed, ScrollTrigger } from "./gsap";

const LenisContext = createContext<Lenis | null>(null);

/** Die Lenis-Instanz, falls weiches Scrollen aktiv ist (sonst null: natives Scrollen). */
export const useLenis = () => useContext(LenisContext);

/**
 * Weiches Scrollen mit Lenis, nur mit Maus/Trackpad und wenn Bewegung erlaubt ist.
 * Touch und „Bewegung reduzieren“ behalten das native Scrollen.
 * GSAP treibt Lenis an, damit ScrollTrigger und Scrollen dieselbe Zeitbasis haben.
 */
export function SmoothScroll({ children }: { children: React.ReactNode }) {
  const [lenis, setLenis] = useState<Lenis | null>(null);

  useEffect(() => {
    if (!motionAllowed() || !window.matchMedia("(pointer: fine)").matches) return;
    const instance = new Lenis({
      lerp: tokens.lenis.lerp,
      wheelMultiplier: tokens.lenis.wheelMultiplier,
      anchors: true,
    });
    instance.on("scroll", ScrollTrigger.update);
    const tick = (time: number) => instance.raf(time * 1000);
    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(0);
    // eslint-disable-next-line react-hooks/set-state-in-effect -- Instanz existiert erst im Browser
    setLenis(instance);
    return () => {
      gsap.ticker.remove(tick);
      instance.destroy();
      setLenis(null);
    };
  }, []);

  return <LenisContext.Provider value={lenis}>{children}</LenisContext.Provider>;
}
