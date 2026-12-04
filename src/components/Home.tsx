import type { Locale } from "../content/types";
import { sectionIds, ui } from "../content/ui";
import { Footer } from "../sections/Footer";
import { ScrollProgress } from "./motion/ScrollProgress";
import { SmoothScroll } from "./motion/SmoothScroll";
import { Orb } from "./orb/Orb";
import type { OrbKey } from "./orb/states";
import { Hero } from "../sections/Hero";
import { Nav } from "../sections/Nav";

/**
 * Setzt die Startseite zusammen. Die Abschnitte sind vorerst nur Rahmen mit
 * ihren Ankern; Startbereich (#4), Inhalte (#5) und Arbeitsweise (#6) folgen.
 * Hinter allem liegt die Begleiter-Kugel, die den `data-orb`-Zuständen folgt.
 */
export function Home({ locale }: { locale: Locale }) {
  const t = ui[locale];
  // Reihenfolge und Kugel-Zustände nach dem Bewegungs-Drehbuch (Über mich folgt in #5).
  const sections: { id: string; title: string; orb: OrbKey }[] = [
    { id: sectionIds.skills, title: t.nav.skills, orb: "side" },
    { id: sectionIds.timeline, title: t.nav.timeline, orb: "timeline" },
    { id: sectionIds.workflow, title: t.nav.workflow, orb: "workflow" },
    { id: sectionIds.role, title: t.nav.role, orb: "role" },
    { id: sectionIds.projects, title: t.nav.projects, orb: "projects" },
    { id: sectionIds.contact, title: t.nav.contact, orb: "contact" },
  ];

  return (
    <SmoothScroll>
      <ScrollProgress />
      <Orb />
      <Nav locale={locale} />
      <main>
        <Hero locale={locale} />

        {sections.map((s) => (
          <section key={s.id} id={s.id} data-orb={s.orb} className="scroll-mt-20 border-t border-line">
            <div className="mx-auto max-w-6xl px-5 py-28 md:px-8">
              <h2 className="font-mono text-xs uppercase tracking-widest text-muted-2">{s.title}</h2>
            </div>
          </section>
        ))}
      </main>
      <Footer locale={locale} />
    </SmoothScroll>
  );
}
