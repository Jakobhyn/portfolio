"use client";

import { useEffect, useId, useState } from "react";
import { getContent } from "../content/select";
import type { Locale } from "../content/types";
import { sectionIds, ui } from "../content/ui";
import { LangSwitch } from "../components/ui/LangSwitch";
import { routes } from "../lib/site";

const COMPACT_AFTER = 40;
const order = ["timeline", "workflow", "skills", "projects", "contact"] as const;

export function Nav({ locale }: { locale: Locale }) {
  const t = ui[locale];
  const { profile } = getContent(locale);
  const [compact, setCompact] = useState(false);
  const [open, setOpen] = useState(false);
  const menuId = useId();

  useEffect(() => {
    const onScroll = () => setCompact(window.scrollY > COMPACT_AFTER);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const links = order.map((key) => ({ key, label: t.nav[key], href: `#${sectionIds[key]}` }));

  return (
    <header
      data-compact={compact}
      className={`fixed inset-x-0 top-0 z-50 border-b transition-[background-color,border-color,padding] duration-300 ${
        compact || open
          ? "border-line bg-bg/85 py-3 backdrop-blur-md"
          : "border-transparent bg-transparent py-5"
      }`}
    >
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-6 px-5 md:px-8">
        <a href={routes[locale].home} className="text-sm font-medium tracking-tight text-ink">
          {profile.name}
          <span className="text-accent">.</span>
        </a>

        <nav aria-label={t.navLabel} className="hidden md:block">
          <ul className="flex items-center gap-7">
            {links.map((l) => (
              <li key={l.key}>
                <a href={l.href} className="text-sm text-muted transition-colors hover:text-ink">
                  {l.label}
                </a>
              </li>
            ))}
          </ul>
        </nav>

        <div className="flex items-center gap-3">
          <LangSwitch locale={locale} />
          <a
            href={`#${sectionIds.contact}`}
            className="hidden rounded-full bg-ink px-4 py-2 text-sm font-medium text-bg transition-colors hover:bg-accent md:inline-block"
          >
            {t.cta}
          </a>
          <button
            type="button"
            aria-expanded={open}
            aria-controls={menuId}
            aria-label={open ? t.menuClose : t.menuOpen}
            onClick={() => setOpen((o) => !o)}
            className="flex h-9 w-9 flex-col items-center justify-center gap-1.5 rounded-full border border-line md:hidden"
          >
            <span
              className={`h-px w-4 bg-ink transition-transform duration-300 ${open ? "translate-y-[3.5px] rotate-45" : ""}`}
            />
            <span
              className={`h-px w-4 bg-ink transition-transform duration-300 ${open ? "-translate-y-[3.5px] -rotate-45" : ""}`}
            />
          </button>
        </div>
      </div>

      <div id={menuId} hidden={!open} className="md:hidden">
        <ul className="mx-auto flex max-w-6xl flex-col px-5 pb-4 pt-2">
          {links.map((l) => (
            <li key={l.key} className="border-b border-line last:border-0">
              <a href={l.href} onClick={() => setOpen(false)} className="block py-3 text-lg text-ink">
                {l.label}
              </a>
            </li>
          ))}
          <li className="pt-4">
            <a
              href={`#${sectionIds.contact}`}
              onClick={() => setOpen(false)}
              className="inline-block rounded-full bg-ink px-4 py-2 text-sm font-medium text-bg"
            >
              {t.cta}
            </a>
          </li>
        </ul>
      </div>
    </header>
  );
}
