"use client";

import { Fragment, useRef } from "react";
import { gsap, motionAllowed, useGSAP } from "../components/motion/gsap";
import { tokens } from "../components/motion/tokens";
import { orbIntro } from "../components/orb/intro";
import { getContent } from "../content/select";
import type { Locale } from "../content/types";
import { sectionIds, ui } from "../content/ui";

/** Trennt einen abschließenden Punkt ab, damit er in Akzentfarbe „einfallen“ kann. */
function splitDot(text: string): [string, string] {
  return text.endsWith(".") ? [text.slice(0, -1), "."] : [text, ""];
}

/** Wörter einzeln in Masken, damit sie beim Aufbau von unten aufsteigen können. */
function Words({ text }: { text: string }) {
  const words = text.split(" ");
  return words.map((w, i) => (
    <Fragment key={i}>
      <span className="inline-block overflow-hidden pb-[0.08em] align-bottom">
        <span data-word data-intro className="inline-block">
          {w}
        </span>
      </span>
      {i < words.length - 1 ? " " : null}
    </Fragment>
  ));
}

function Corners() {
  const base = "pointer-events-none absolute h-3 w-3 border-muted-2/40";
  return (
    <div aria-hidden="true" data-intro-fade data-intro className="hidden md:block">
      <span className={`${base} left-6 top-24 border-l border-t`} />
      <span className={`${base} right-6 top-24 border-r border-t`} />
      <span className={`${base} bottom-28 left-6 border-b border-l`} />
      <span className={`${base} bottom-28 right-6 border-b border-r`} />
    </div>
  );
}

/**
 * Startbereich (Drehbuch 4.2). Im HTML ist alles sichtbar. Mit Bewegung läuft beim
 * ersten Laden einmal der Aufbau: Kugel sammelt sich, Ring zeichnet sich, Wörter steigen
 * auf, der Punkt fällt ein, Statusleiste und Navigation folgen.
 */
export function Hero({ locale }: { locale: Locale }) {
  const c = getContent(locale);
  const t = ui[locale].hero;
  const [line2, dot] = splitDot(c.headline.line2);
  const ref = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const root = document.documentElement;
      const done = () => root.classList.add("intro-done");
      if (!motionAllowed() || !ref.current) return done();

      const q = gsap.utils.selector(ref);
      const hint = q("[data-hint]")[0] as HTMLElement | undefined;

      // Scroll-Hinweis verschwindet beim ersten Scrollen.
      const hideHint = () => {
        if (window.scrollY > 10 && hint) gsap.to(hint, { autoAlpha: 0, duration: tokens.duration.short });
      };
      window.addEventListener("scroll", hideHint, { passive: true });

      // Wegscrollen: Überschrift läuft schneller nach oben und verblasst.
      gsap.to(q("h1"), {
        yPercent: -35,
        opacity: 0.15,
        ease: "none",
        scrollTrigger: { trigger: ref.current, start: "top top", end: "bottom top", scrub: tokens.scrub },
      });

      // Aufbau nur beim ersten Laden oben auf der Seite, nicht beim Einstieg über einen Anker.
      if (window.location.hash || window.scrollY > 50) {
        done();
        return () => window.removeEventListener("scroll", hideHint);
      }

      orbIntro.intro = 0;
      orbIntro.ring = 0;
      const tl = gsap.timeline({ onComplete: done });
      tl.to(orbIntro, { intro: 1, duration: tokens.duration.long, ease: "none" }, 0)
        .to(orbIntro, { ring: 1, duration: 0.8, ease: "power2.inOut" }, 0.6)
        .fromTo(
          q("[data-word]"),
          { yPercent: 110, opacity: 1 },
          { yPercent: 0, duration: tokens.duration.medium, ease: tokens.ease.out, stagger: tokens.stagger.word },
          0.5,
        )
        .fromTo(
          q("[data-accent]"),
          { yPercent: -160, opacity: 0 },
          { yPercent: 0, opacity: 1, duration: 0.6, ease: "back.out(3)" },
          1.25,
        )
        .fromTo(
          q("[data-intro-up]"),
          { y: 12, opacity: 0 },
          { y: 0, opacity: 1, duration: 0.6, ease: tokens.ease.out, stagger: tokens.stagger.line },
          1.1,
        )
        .fromTo(q("[data-rule]"), { scaleX: 0, opacity: 1 }, { scaleX: 1, duration: 0.5, ease: tokens.ease.out }, 1.4)
        .fromTo(
          q("[data-status]"),
          { y: 8, opacity: 0 },
          { y: 0, opacity: 1, duration: 0.5, ease: tokens.ease.out, stagger: 0.1 },
          1.6,
        )
        .fromTo(
          "header[data-site-nav]",
          { y: -8, opacity: 0 },
          { y: 0, opacity: 1, duration: 0.6, ease: tokens.ease.out, clearProps: "transform,opacity" },
          1.5,
        )
        .fromTo(q("[data-intro-fade]"), { opacity: 0 }, { opacity: 1, duration: 0.6 }, 1.8);

      return () => {
        window.removeEventListener("scroll", hideHint);
        orbIntro.intro = 1;
        orbIntro.ring = 1;
      };
    },
    { scope: ref },
  );

  return (
    <section ref={ref} data-orb="hero" className="relative flex min-h-dvh flex-col overflow-hidden">
      <Corners />

      <div className="relative mx-auto flex w-full max-w-6xl flex-1 flex-col justify-center gap-7 px-5 pb-16 pt-32 md:px-8">
        <p data-intro-up data-intro className="font-mono text-xs text-muted md:text-[13px]">
          {c.profile.location} · {t.eyebrow}
        </p>
        <h1
          aria-label={`${c.headline.line1} ${c.headline.line2}`}
          className="text-[clamp(2.9rem,9vw,6.5rem)] font-normal leading-[0.98] tracking-[-0.035em]"
        >
          <Words text={c.headline.line1} />
          <br />
          <span className="text-muted-2">
            <Words text={line2} />
          </span>
          {dot && (
            <span data-accent data-intro className="inline-block text-accent">
              {dot}
            </span>
          )}
        </h1>
        <p
          data-intro-up
          data-intro
          className="max-w-[32.5rem] text-base leading-relaxed text-[#b4b5ae] md:text-lg"
        >
          {c.headline.lead}
        </p>
        <div data-intro-up data-intro className="flex flex-wrap items-center gap-3.5">
          <a
            href={`#${sectionIds.timeline}`}
            className="rounded-[10px] bg-ink px-5 py-3.5 text-[15px] font-medium text-bg transition-colors hover:bg-accent"
          >
            {t.primary}
          </a>
          <a
            href={`#${sectionIds.workflow}`}
            className="rounded-[10px] border border-[#3a3b37] px-5 py-3.5 text-[15px] text-ink transition-colors hover:border-accent"
          >
            {t.secondary}
          </a>
        </div>
      </div>

      <div
        data-hint
        data-intro-fade
        data-intro
        aria-hidden="true"
        className="absolute bottom-28 right-6 hidden flex-col items-center gap-3 font-mono text-[11px] text-muted-2 md:flex md:right-8"
      >
        <span className="[writing-mode:vertical-rl]">{t.scroll}</span>
        <span className="scroll-track relative h-14 w-px overflow-hidden bg-line" />
      </div>

      <div className="relative">
        <span
          data-rule
          data-intro
          aria-hidden="true"
          className="absolute inset-x-0 top-0 h-px origin-left bg-line"
        />
        <ul
          aria-label={t.statusLabel}
          className="grid grid-cols-1 bg-bg/60 backdrop-blur-sm md:grid-cols-3 md:bg-transparent md:backdrop-blur-none"
        >
          {c.statusStrip.map((s) => (
            <li
              key={s.label}
              data-status
              data-intro
              data-current={s.current ? "" : undefined}
              className="border-line px-5 py-4 not-last:border-b md:px-8 md:py-5 md:not-last:border-b-0 md:not-last:border-r"
            >
              <span className={`flex items-center gap-2 text-[13px] ${s.current ? "text-accent" : "text-muted"}`}>
                {s.current && <span aria-hidden="true" className="pulse-dot h-1.5 w-1.5 rounded-full bg-accent" />}
                {s.label}
              </span>
              <span className="mt-1 block text-base">{s.text}</span>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
