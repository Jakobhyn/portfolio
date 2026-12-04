"use client";

import type { Locale } from "../../content/types";
import { ui } from "../../content/ui";
import { LANG_STORAGE_KEY } from "../../lib/lang";
import { otherLocale, routes } from "../../lib/site";

/**
 * Link in die andere Sprache. Merkt sich die Wahl, damit die automatische
 * Spracherkennung sie nicht wieder überstimmt. `href` zeigt auf die passende
 * Seite in der anderen Sprache (Standard: deren Startseite).
 */
export function LangSwitch({ locale, href }: { locale: Locale; href?: string }) {
  const target = otherLocale(locale);
  const t = ui[locale];
  return (
    <a
      href={href ?? routes[target].home}
      hrefLang={target}
      lang={target}
      aria-label={t.switchTo}
      onClick={() => {
        try {
          localStorage.setItem(LANG_STORAGE_KEY, target);
        } catch {
          // Speicher gesperrt (z. B. privater Modus): dann eben ohne Merken.
        }
      }}
      className="rounded-full border border-line px-3 py-1.5 font-mono text-xs tracking-widest text-muted transition-colors hover:border-accent hover:text-ink"
    >
      {t.switchShort}
    </a>
  );
}
