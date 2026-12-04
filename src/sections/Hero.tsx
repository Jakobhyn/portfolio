import { getContent } from "../content/select";
import type { Locale } from "../content/types";
import { sectionIds, ui } from "../content/ui";
import { Orb } from "../components/orb/Orb";

/** Trennt einen abschließenden Punkt ab, damit er in Akzentfarbe erscheinen kann. */
function splitDot(text: string): [string, string] {
  return text.endsWith(".") ? [text.slice(0, -1), "."] : [text, ""];
}

/** Startbereich nach Entwurf D: Überschrift, Lead, zwei Buttons, Kugel, Statusleiste. */
export function Hero({ locale }: { locale: Locale }) {
  const c = getContent(locale);
  const t = ui[locale].hero;
  const [line2, dot] = splitDot(c.headline.line2);
  const last = c.statusStrip.length - 1;

  return (
    <section className="relative flex min-h-dvh flex-col overflow-hidden">
      <Orb className="absolute right-0 top-[42%] aspect-square w-[min(1150px,170vw)] -translate-y-1/2 translate-x-[38%] opacity-40 md:top-1/2 md:w-[min(1150px,95vw)] md:translate-x-[29%] md:opacity-100" />

      <div className="relative mx-auto flex w-full max-w-6xl flex-1 flex-col justify-center gap-7 px-5 pb-16 pt-32 md:px-8">
        <p className="font-mono text-xs text-muted md:text-[13px]">
          {c.profile.location} · {t.eyebrow}
        </p>
        <h1 className="text-[clamp(2.9rem,9vw,6.5rem)] font-normal leading-[0.98] tracking-[-0.035em]">
          {c.headline.line1}
          <br />
          <span className="text-muted-2">{line2}</span>
          {dot && (
            <span data-accent className="text-accent">
              {dot}
            </span>
          )}
        </h1>
        <p className="max-w-[32.5rem] text-base leading-relaxed text-[#b4b5ae] md:text-lg">{c.headline.lead}</p>
        <div className="flex flex-wrap items-center gap-3.5">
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

      <ul
        aria-label={t.statusLabel}
        className="relative grid grid-cols-1 border-t border-line bg-bg/60 backdrop-blur-sm md:grid-cols-3 md:bg-transparent md:backdrop-blur-none"
      >
        {c.statusStrip.map((s, i) => (
          <li
            key={s.label}
            data-current={i === last ? "" : undefined}
            className="border-line px-5 py-4 not-last:border-b md:px-8 md:py-5 md:not-last:border-b-0 md:not-last:border-r"
          >
            <span
              className={`block text-[13px] ${i === last ? "text-accent before:mr-1.5 before:content-['●']" : "text-muted"}`}
            >
              {s.label}
            </span>
            <span className="mt-1 block text-base">{s.text}</span>
          </li>
        ))}
      </ul>
    </section>
  );
}
