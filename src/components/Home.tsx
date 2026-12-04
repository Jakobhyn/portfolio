import { getContent } from "../content/select";
import type { Locale } from "../content/types";
import { sectionIds, ui } from "../content/ui";
import { Footer } from "../sections/Footer";
import { Nav } from "../sections/Nav";

/**
 * Setzt die Startseite zusammen. Die Abschnitte sind vorerst nur Rahmen mit
 * ihren Ankern; Startbereich (#4), Inhalte (#5) und Arbeitsweise (#6) folgen.
 */
export function Home({ locale }: { locale: Locale }) {
  const c = getContent(locale);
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
        <section className="mx-auto flex min-h-dvh max-w-6xl flex-col justify-center px-5 pt-24 md:px-8">
          <h1 className="text-[clamp(2.75rem,8vw,6.5rem)] font-light leading-[0.95] tracking-tighter">
            {c.headline.line1}
            <br />
            <span className="text-muted-2">{c.headline.line2}</span>
          </h1>
          <p className="mt-8 max-w-xl text-lg text-muted">{c.headline.lead}</p>
        </section>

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
