import { getContent, socialLinks } from "../content/select";
import type { Locale } from "../content/types";
import { ui } from "../content/ui";
import { routes } from "../lib/site";

export function Footer({ locale }: { locale: Locale }) {
  const t = ui[locale];
  const { profile } = getContent(locale);
  const links = socialLinks(profile);

  return (
    <footer className="border-t border-line">
      <div className="mx-auto max-w-6xl px-5 pb-10 pt-16 md:px-8">
        <p
          aria-hidden="true"
          className="select-none text-[clamp(3rem,13vw,11rem)] font-light leading-[0.9] tracking-tighter text-ink"
        >
          {profile.name}
          <span className="text-accent">.</span>
        </p>

        <div className="mt-12 flex flex-col gap-6 border-t border-line pt-6 text-sm text-muted md:flex-row md:items-center md:justify-between">
          <ul className="flex flex-wrap gap-x-6 gap-y-2">
            {links.map((l) => (
              <li key={l.label}>
                <a href={l.href} target="_blank" rel="noopener noreferrer" className="hover:text-ink">
                  {l.label}
                </a>
              </li>
            ))}
          </ul>
          <ul className="flex flex-wrap gap-x-6 gap-y-2">
            <li>
              <a href={routes[locale].imprint} className="hover:text-ink">
                {t.imprint}
              </a>
            </li>
            <li>
              <a href={routes[locale].privacy} className="hover:text-ink">
                {t.privacy}
              </a>
            </li>
          </ul>
        </div>
        <p className="mt-6 font-mono text-xs text-muted-2">
          © {new Date().getFullYear()} {profile.name} · {t.footerNote}
        </p>
      </div>
    </footer>
  );
}
