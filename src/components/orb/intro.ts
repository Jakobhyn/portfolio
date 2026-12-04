/**
 * Gemeinsamer Zustand für den Aufbau der Kugel beim ersten Laden (Drehbuch 4.2).
 * Der Startbereich tweent die Werte mit GSAP, der Canvas liest sie in jedem Bild.
 * Ohne Aufbau (reduzierte Bewegung, Einstieg über Anker) bleiben beide bei 1.
 */
export const orbIntro = {
  /** 0 = Punkte als weite Wolke, 1 = fertige Kugel. */
  intro: 1,
  /** Wie weit der Orbit-Ring gezeichnet ist (0..1). */
  ring: 1,
  /** Zusätzliches Aufleuchten (0..1). */
  flash: 0,
};
