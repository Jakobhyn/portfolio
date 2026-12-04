import type { Locale } from "./types";

/** Anker der Abschnitte – in beiden Sprachen gleich. */
export const sectionIds = {
  timeline: "werdegang",
  workflow: "arbeitsweise",
  role: "rolle",
  skills: "koennen",
  projects: "projekte",
  contact: "kontakt",
} as const;

type SectionKey = keyof typeof sectionIds;

interface UiText {
  navLabel: string;
  nav: Record<SectionKey, string>;
  cta: string;
  menuOpen: string;
  menuClose: string;
  /** Beschriftung des Links in die jeweils andere Sprache. */
  switchTo: string;
  switchShort: string;
  imprint: string;
  privacy: string;
  backHome: string;
  footerNote: string;
  hero: { eyebrow: string; primary: string; secondary: string; statusLabel: string; scroll: string };
  legal: {
    imprint: { title: string; address: string; body: string };
    privacy: { title: string; body: string };
  };
}

export const ui: Record<Locale, UiText> = {
  de: {
    navLabel: "Hauptnavigation",
    nav: {
      timeline: "Werdegang",
      workflow: "Arbeitsweise",
      role: "Rolle",
      skills: "Können",
      projects: "Projekte",
      contact: "Kontakt",
    },
    cta: "Kontakt aufnehmen",
    menuOpen: "Menü öffnen",
    menuClose: "Menü schließen",
    switchTo: "English version",
    switchShort: "EN",
    imprint: "Impressum",
    privacy: "Datenschutz",
    backHome: "Zur Startseite",
    footerNote: "Gebaut mit Next.js, gehostet auf Vercel.",
    hero: {
      eyebrow: "Informatik · Product Engineering & IT",
      primary: "Werdegang ansehen",
      secondary: "So arbeite ich",
      statusLabel: "Aktueller Stand",
      scroll: "Scrollen",
    },
    legal: {
      imprint: {
        title: "Impressum",
        address: "[PLATZHALTER: Anschrift]",
        body: "[PLATZHALTER: Impressumstext]",
      },
      privacy: {
        title: "Datenschutzerklärung",
        body: "[PLATZHALTER: Datenschutzerklärung]",
      },
    },
  },
  en: {
    navLabel: "Main navigation",
    nav: {
      timeline: "Journey",
      workflow: "Approach",
      role: "Role",
      skills: "Skills",
      projects: "Projects",
      contact: "Contact",
    },
    cta: "Get in touch",
    menuOpen: "Open menu",
    menuClose: "Close menu",
    switchTo: "Deutsche Version",
    switchShort: "DE",
    imprint: "Imprint",
    privacy: "Privacy",
    backHome: "Back to home",
    footerNote: "Built with Next.js, hosted on Vercel.",
    hero: {
      eyebrow: "Computer science · Product Engineering & IT",
      primary: "View my journey",
      secondary: "How I work",
      statusLabel: "Status",
      scroll: "Scroll",
    },
    legal: {
      imprint: {
        title: "Imprint",
        address: "[PLACEHOLDER: address]",
        body: "[PLACEHOLDER: imprint text]",
      },
      privacy: {
        title: "Privacy policy",
        body: "[PLACEHOLDER: privacy policy text]",
      },
    },
  },
};
