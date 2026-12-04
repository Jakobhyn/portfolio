/** Gemeinsame Bewegungswerte (Bewegungs-Drehbuch, Abschnitt 2). */
export const tokens = {
  ease: {
    /** Einblenden. */
    out: "power3.out",
    /** Wechsel der Kugel zwischen Zuständen. */
    inOut: "power2.inOut",
    /** Alles, was an das Scrollen gekoppelt ist. */
    none: "none",
  },
  duration: { short: 0.4, medium: 0.8, long: 1.6 },
  stagger: { word: 0.04, line: 0.08 },
  /** Glättung für scrub (Sekunden bis zum Aufholen). */
  scrub: 0.6,
  lenis: { lerp: 0.1, wheelMultiplier: 1 },
} as const;
