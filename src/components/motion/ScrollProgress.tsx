"use client";

import { useRef } from "react";
import { gsap, motionAllowed, useGSAP } from "./gsap";

/** 1-px-Akzentlinie am oberen Rand, die den Scrollfortschritt der ganzen Seite zeigt. */
export function ScrollProgress() {
  const ref = useRef<HTMLDivElement>(null);

  useGSAP(() => {
    if (!motionAllowed() || !ref.current) return;
    gsap.fromTo(
      ref.current,
      { scaleX: 0 },
      {
        scaleX: 1,
        ease: "none",
        scrollTrigger: { trigger: document.documentElement, start: "top top", end: "bottom bottom", scrub: true },
      },
    );
  });

  return (
    <div
      ref={ref}
      aria-hidden="true"
      className="pointer-events-none fixed inset-x-0 top-0 z-[60] h-px origin-left scale-x-0 bg-accent [html:not(.js-motion)_&]:hidden"
    />
  );
}
