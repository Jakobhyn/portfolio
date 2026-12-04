import { content } from "./content";
import type { Content, ContentSource, L10n, Locale, Profile } from "./types";

/** Ab so vielen Projekten wird aus der Liste eine horizontale Galerie. */
const GALLERY_FROM = 3;

export function projectLayout(count: number): "stack" | "gallery" {
  return count >= GALLERY_FROM ? "gallery" : "stack";
}

/** Social-Links in fester Reihenfolge; leere oder fehlende Felder fallen weg. */
export function socialLinks(
  profile: Pick<Profile, "linkedin" | "github" | "instagram">,
): { label: string; href: string }[] {
  const candidates = [
    { label: "LinkedIn", href: profile.linkedin },
    { label: "GitHub", href: profile.github },
    { label: "Instagram", href: profile.instagram },
  ];
  return candidates
    .filter((c): c is { label: string; href: string } => (c.href ?? "").trim() !== "")
    .map(({ label, href }) => ({ label, href }));
}

export function resolve(source: ContentSource, locale: Locale): Content {
  const t = (text: L10n) => text[locale];
  return {
    profile: { ...source.profile, location: t(source.profile.location) },
    headline: {
      line1: t(source.headline.line1),
      line2: t(source.headline.line2),
      lead: t(source.headline.lead),
    },
    statusStrip: source.statusStrip.map((s) => ({
      label: t(s.label),
      text: t(s.text),
      ...(s.current ? { current: true } : {}),
    })),
    skills: [...source.skills],
    about: source.about.map(t),
    workflow: source.workflow.map((s) => ({ key: s.key, label: t(s.label), text: t(s.text) })),
    roles: source.roles.map((r) => ({ title: t(r.title), principles: r.principles.map(t) })),
    timeline: source.timeline.map((s) => ({
      period: t(s.period),
      title: t(s.title),
      place: t(s.place),
      ...(s.note ? { note: t(s.note) } : {}),
      ...(s.placeholder ? { placeholder: true } : {}),
    })),
    projects: source.projects.map((p) => ({
      ...p,
      tags: [...p.tags],
      role: t(p.role),
      summary: t(p.summary),
      hook: t(p.hook),
    })),
    contact: { title: t(source.contact.title), text: t(source.contact.text) },
  };
}

export function getContent(locale: Locale): Content {
  return resolve(content, locale);
}
