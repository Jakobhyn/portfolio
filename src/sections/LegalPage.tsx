import { getContent } from "../content/select";
import type { Locale } from "../content/types";
import { ui } from "../content/ui";
import { LangSwitch } from "../components/ui/LangSwitch";
import { Placeholder } from "../components/ui/Placeholder";
import { otherLocale, routes } from "../lib/site";
import { Footer } from "./Footer";

/** Impressum bzw. Datenschutz – Inhalte bleiben Platzhalter, bis Jakob sie liefert. */
export function LegalPage({ locale, page }: { locale: Locale; page: "imprint" | "privacy" }) {
  const t = ui[locale];
  const { profile } = getContent(locale);
  const texts = t.legal[page];

  return (
    <>
      <header className="border-b border-line">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-5 py-5 md:px-8">
          <a href={routes[locale].home} className="text-sm font-medium tracking-tight">
            {profile.name}
            <span className="text-accent">.</span>
          </a>
          <LangSwitch locale={locale} href={routes[otherLocale(locale)][page]} />
        </div>
      </header>
      <main className="mx-auto max-w-3xl px-5 py-20 md:px-8">
        <a href={routes[locale].home} className="font-mono text-xs uppercase tracking-widest text-muted-2 hover:text-ink">
          ← {t.backHome}
        </a>
        <h1 className="mt-6 text-4xl font-light tracking-tight md:text-5xl">{texts.title}</h1>
        <div className="mt-10 flex flex-col gap-4">
          {"address" in texts && <Placeholder label={texts.address} />}
          <Placeholder label={texts.body} className="min-h-40" />
        </div>
      </main>
      <Footer locale={locale} />
    </>
  );
}
