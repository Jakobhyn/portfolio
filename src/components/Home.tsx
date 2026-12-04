import type { Locale } from "../content/types";
import { sectionIds, ui } from "../content/ui";
import { Footer } from "../sections/Footer";
import { Hero } from "../sections/Hero";
import { Nav } from "../sections/Nav";

/**
 * Setzt die Startseite zusammen. Die Abschnitte unter dem Startbereich sind
 * vorerst nur Rahmen mit ihren Ankern; Inhalte (#5) und Arbeitsweise (#6) folgen.
 */
export function Home({ locale }: { locale: Locale }) {
  const t = ui[locale];
  const sections = [
    { id: sectionIds.timeline, title: t.nav.timeline },
    { id: sectionIds.workflow, title: t.nav.workflow },
    { id: sectionIds.skills, title: t.nav.skills },
    { id: sectionIds.projects, title: t.nav.projects },
    { id: sectionIds.contact, title: t.nav.contact },
  ];

  return (
    <>
      <Nav locale={locale} />
      <main>
        <Hero locale={locale} />

        {sections.map((s) => (
          <section key={s.id} id={s.id} className="scroll-mt-20 border-t border-line">
            <div className="mx-auto max-w-6xl px-5 py-28 md:px-8">
              <h2 className="font-mono text-xs uppercase tracking-widest text-muted-2">{s.title}</h2>
            </div>
          </section>
        ))}
      </main>
      <Footer locale={locale} />
    </>
  );
}
