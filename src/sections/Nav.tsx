"use client";

import { useEffect, useId, useLayoutEffect, useRef, useState } from "react";
import { getContent } from "../content/select";
import type { Locale } from "../content/types";
import { sectionIds, ui } from "../content/ui";
import { LangSwitch } from "../components/ui/LangSwitch";
import { routes } from "../lib/site";

/** Ab hier wird die Navigation kompakt (Drehbuch 4.1). */
const COMPACT_AFTER = 80;
/** Erst ab hier versteckt sie sich beim Runterscrollen. */
const HIDE_AFTER = 120;
/** Ein Abschnitt gilt als aktiv, sobald sein Anfang 40 % der Bildschirmhöhe erreicht. */
const PROBE = 0.4;
const order = ["timeline", "workflow", "role", "skills", "projects", "contact"] as const;

/** Der Abschnitt, dessen Anfang zuletzt die Prüflinie `probe` passiert hat, sonst null. */
export function activeSection(sections: { id: string; top: number }[], probe: number): string | null {
  let best: { id: string; top: number } | null = null;
  for (const s of sections) if (s.top <= probe && (!best || s.top > best.top)) best = s;
  return best?.id ?? null;
}

const useIsoLayoutEffect = typeof window === "undefined" ? useEffect : useLayoutEffect;

export function Nav({ locale }: { locale: Locale }) {
  const t = ui[locale];
  const { profile } = getContent(locale);
  const [compact, setCompact] = useState(false);
  const [hidden, setHidden] = useState(false);
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState<string | null>(null);
  const [marker, setMarker] = useState<{ x: number; visible: boolean }>({ x: 0, visible: false });
  const listRef = useRef<HTMLUListElement>(null);
  const openRef = useRef(open);
  const menuId = useId();

  useEffect(() => {
    openRef.current = open;
  }, [open]);
  // Bei offenem Menü bleibt die Navigation immer sichtbar.
  const isHidden = hidden && !open;

  useEffect(() => {
    let last = window.scrollY;
    const onScroll = () => {
      const y = window.scrollY;
      setCompact(y > COMPACT_AFTER);
      if (!openRef.current) {
        if (y <= HIDE_AFTER || y < last) setHidden(false);
        else if (y > last) setHidden(true);
      }
      last = y;
      const ids = order.map((k) => sectionIds[k]);
      const sections = ids.flatMap((id) => {
        const el = document.getElementById(id);
        return el ? [{ id, top: el.getBoundingClientRect().top }] : [];
      });
      setActive(activeSection(sections, window.innerHeight * PROBE));
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, []);

  // Akzentpunkt gleitet unter den Menüeintrag des aktiven Abschnitts.
  useIsoLayoutEffect(() => {
    const list = listRef.current;
    const link = active ? list?.querySelector<HTMLElement>(`a[href="#${active}"]`) : null;
    if (!list || !link) {
      setMarker((m) => ({ ...m, visible: false }));
      return;
    }
    setMarker({ x: link.offsetLeft + link.offsetWidth / 2, visible: true });
  }, [active]);

  const links = order.map((key) => ({ key, label: t.nav[key], href: `#${sectionIds[key]}`, id: sectionIds[key] }));

  return (
    <header
      data-site-nav
      data-compact={compact}
      data-hidden={isHidden}
      className={`fixed inset-x-0 top-0 z-50 border-b transition-[background-color,border-color,padding,translate] duration-400 ease-out ${
        compact || open ? "border-line bg-bg/80 py-3 backdrop-blur-md" : "border-transparent bg-transparent py-5"
      } ${isHidden ? "-translate-y-full" : "translate-y-0"}`}
    >
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-6 px-5 md:px-8">
        <a href={routes[locale].home} className="text-sm font-medium tracking-tight text-ink">
          {profile.name}
          <span className="text-accent">.</span>
        </a>

        <nav aria-label={t.navLabel} className="hidden md:block">
          <ul ref={listRef} className="relative flex items-center gap-7">
            {links.map((l) => (
              <li key={l.key}>
                <a
                  href={l.href}
                  aria-current={active === l.id ? "location" : undefined}
                  className={`text-sm transition-colors hover:text-ink ${active === l.id ? "text-ink" : "text-muted"}`}
                >
                  {l.label}
                </a>
              </li>
            ))}
            <span
              aria-hidden="true"
              className="pointer-events-none absolute -bottom-2.5 left-0 h-1 w-1 -translate-x-1/2 rounded-full bg-accent transition-[transform,opacity] duration-400 ease-out"
              style={{ transform: `translateX(${marker.x}px)`, opacity: marker.visible ? 1 : 0 }}
            />
          </ul>
        </nav>

        <div className="flex items-center gap-3">
          <LangSwitch locale={locale} />
          <a
            href={`#${sectionIds.contact}`}
            className="hidden rounded-lg bg-ink px-4 py-2 text-sm font-medium text-bg transition-colors hover:bg-accent md:inline-block"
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
              className="inline-block rounded-lg bg-ink px-4 py-2 text-sm font-medium text-bg"
            >
              {t.cta}
            </a>
          </li>
        </ul>
      </div>
    </header>
  );
}
