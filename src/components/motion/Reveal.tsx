"use client";

import { useRef } from "react";
import { tokens } from "./tokens";
import { gsap, motionAllowed, useGSAP } from "./gsap";

/**
 * Blendet den Inhalt einmal ein, sobald er ins Bild kommt. Im HTML vom Server ist
 * er immer sichtbar; versteckt wird erst im Browser, und nur wenn Bewegung erlaubt ist.
 */
export function Reveal({
  children,
  delay = 0,
  className,
}: {
  children: React.ReactNode;
  delay?: number;
  className?: string;
}) {
  const ref = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      if (!motionAllowed() || !ref.current) return;
      gsap.from(ref.current, {
        opacity: 0,
        y: 24,
        duration: tokens.duration.medium,
        ease: tokens.ease.out,
        delay,
        scrollTrigger: { trigger: ref.current, start: "top 85%", once: true },
      });
    },
    { scope: ref },
  );

  return (
    <div ref={ref} className={className}>
      {children}
    </div>
  );
}
