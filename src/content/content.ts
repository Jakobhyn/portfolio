import type { ContentSource } from "./types";

/*
 * Alle Inhalte der Seite, in beiden Sprachen.
 *
 * - Neues Projekt: Eintrag in `projects` ergänzen, Bild nach `public/projects/` legen
 *   und als `image: "/projects/<datei>"` eintragen. Ab 3 Projekten wird automatisch
 *   eine horizontale Galerie daraus.
 * - Noch fehlende Angaben stehen als `[PLATZHALTER: …]` / `[PLACEHOLDER: …]` drin und
 *   werden auf der Seite sichtbar markiert. Stationen mit Platzhaltern bekommen
 *   `placeholder: true`.
 * - Keine internen Begriffe oder Kennzahlen des Arbeitgebers verwenden.
 */
export const content: ContentSource = {
  profile: {
    name: "Jakob Höynck",
    location: { de: "Köln", en: "Cologne" },
    email: "[PLATZHALTER: E-Mail]",
    linkedin: "https://www.linkedin.com/in/jakob-h%C3%B6ynck-323762264/",
    github: "https://github.com/Jakobhyn",
    instagram: "",
  },

  headline: {
    line1: { de: "Ich baue Wirkung.", en: "I build impact." },
    line2: { de: "Nicht nur Wünsche.", en: "Not just wishes." },
    lead: {
      de: "Ich finde heraus, was nach einem Projekt anders sein soll, lasse die erste Version schnell entstehen und arbeite sie aus, bis Menschen sie gern benutzen.",
      en: "I find out what should be different after a project, get a first version built quickly, and refine it until people enjoy using it.",
    },
  },

  statusStrip: [
    {
      label: { de: "Seit 01.2027", en: "Since 01.2027" },
      text: {
        de: "Product Engineer & IT Support bei Designery Health",
        en: "Product Engineer & IT Support at Designery Health",
      },
      current: true,
    },
    {
      label: { de: "Davor", en: "Before" },
      text: {
        de: "Werkstudent WordPress & Webentwicklung",
        en: "Working student, WordPress & web development",
      },
    },
    {
      label: { de: "Studium", en: "Studies" },
      text: { de: "Informatik an der IU", en: "Computer science at IU" },
    },
  ],

  skills: [
    "Product Engineering",
    "IT Support",
    "TypeScript",
    "React",
    "Next.js",
    "WordPress",
    "CSS",
    "Tailwind CSS",
    "Supabase",
    "Vitest",
    "UI/UX",
    "Testing",
  ],

  about: [
    {
      de: "Ich bin Jakob, studiere Informatik an der IU und stehe kurz vor dem Abschluss. Seit April 2026 baue und betreue ich als Werkstudent WordPress-Websites für Arzt- und Zahnarztpraxen.",
      en: "I'm Jakob, studying computer science at IU and about to graduate. Since April 2026 I've been building and maintaining WordPress websites for medical and dental practices as a working student.",
    },
    {
      de: "Ab Januar 2027 arbeite ich als Product Engineer und im IT Support. Mir ist wichtig, dass das, was ich baue, im Alltag wirklich etwas verbessert – und dass die Technik dabei leise und verlässlich im Hintergrund läuft.",
      en: "From January 2027 I'll work as a Product Engineer and in IT support. What matters to me is that what I build actually improves someone's day – and that the technology runs quietly and reliably in the background.",
    },
  ],

  workflow: [
    {
      key: "request",
      label: { de: "Anfrage", en: "Request" },
      text: {
        de: "Eine Idee, ein Problem oder ein Wunsch kommt rein.",
        en: "An idea, a problem or a wish comes in.",
      },
    },
    {
      key: "understand",
      label: { de: "Verstehen", en: "Understand" },
      text: {
        de: "Was soll danach anders sein? Ich mache das Ziel messbar und lasse es bestätigen, bevor ich baue.",
        en: "What should be different afterwards? I make the goal measurable and get it confirmed before I build.",
      },
    },
    {
      key: "first-version",
      label: { de: "Erste Version", en: "First version" },
      text: {
        de: "Mit KI-Unterstützung steht schnell eine erste Version, an der man etwas sehen und ausprobieren kann.",
        en: "With AI assistance, a first version is ready quickly – something you can see and try out.",
      },
    },
    {
      key: "polish",
      label: { de: "Feinschliff", en: "Polish" },
      text: {
        de: "Gut wird es durch Detailarbeit: testen, Lücken finden, UI und UX schärfen.",
        en: "Detail work is what makes it good: testing, finding gaps, sharpening UI and UX.",
      },
    },
    {
      key: "impact",
      label: { de: "Wirkung", en: "Impact" },
      text: {
        de: "Drei Monate später schaue ich nach: Hat es gewirkt?",
        en: "Three months later I check back: did it work?",
      },
    },
  ],

  roles: [
    {
      title: { de: "Product Engineering", en: "Product Engineering" },
      principles: [
        {
          de: "Wirkung statt Wünsche: Ich frage, was danach anders sein soll, nicht nur, was gebaut werden soll.",
          en: "Impact over wishes: I ask what should be different afterwards, not just what should be built.",
        },
        {
          de: "KI baut die erste Version, gut wird sie durch Detailarbeit.",
          en: "AI builds the first version; detail work is what makes it good.",
        },
        {
          de: "Störungen und Sicherheit gehen vor neuen Features.",
          en: "Outages and security come before new features.",
        },
        {
          de: "Nach dem Release ist nicht Schluss: Ich prüfe, ob es gewirkt hat.",
          en: "Release isn't the end: I check whether it actually worked.",
        },
      ],
    },
    {
      title: { de: "IT Support", en: "IT Support" },
      principles: [
        { de: "Niemand wartet lange.", en: "Nobody waits long." },
        {
          de: "Erklären statt nur lösen – damit es beim nächsten Mal schneller geht.",
          en: "Explaining, not just fixing – so it's quicker next time.",
        },
        {
          de: "Sicherheit läuft im Alltag einfach mit.",
          en: "Security is simply part of everyday work.",
        },
        {
          de: "Das Team merkt die interne IT kaum – weil sie läuft.",
          en: "The team barely notices internal IT – because it just works.",
        },
      ],
    },
  ],

  timeline: [
    {
      period: { de: "[PLATZHALTER: frühere Stationen]", en: "[PLACEHOLDER: earlier positions]" },
      title: { de: "[PLATZHALTER: frühere Stationen]", en: "[PLACEHOLDER: earlier positions]" },
      place: { de: "[PLATZHALTER: Ort]", en: "[PLACEHOLDER: place]" },
      placeholder: true,
    },
    {
      period: { de: "[PLATZHALTER: Studienbeginn]", en: "[PLACEHOLDER: start of studies]" },
      title: { de: "Studium Informatik", en: "Computer science studies" },
      place: { de: "IU Internationale Hochschule", en: "IU International University" },
      placeholder: true,
    },
    {
      period: { de: "04.2026", en: "04.2026" },
      title: {
        de: "Werkstudent WordPress & Webentwicklung",
        en: "Working student, WordPress & web development",
      },
      place: { de: "Designery Health, Köln (hybrid)", en: "Designery Health, Cologne (hybrid)" },
      note: {
        de: "WordPress-Websites für Arzt- und Zahnarztpraxen: Änderungen über ein Ticketsystem, Avada, CSS, Helpdesk.",
        en: "WordPress websites for medical and dental practices: changes via a ticket system, Avada, CSS, helpdesk.",
      },
    },
    {
      period: { de: "[PLATZHALTER: Abschlussdatum]", en: "[PLACEHOLDER: graduation date]" },
      title: { de: "Abschluss Informatik", en: "Graduation in computer science" },
      place: { de: "IU Internationale Hochschule", en: "IU International University" },
      placeholder: true,
    },
    {
      period: { de: "01.2027", en: "01.2027" },
      title: { de: "Product Engineer & IT Support", en: "Product Engineer & IT Support" },
      place: { de: "Designery Health", en: "Designery Health" },
    },
  ],

  projects: [
    {
      slug: "giftwise",
      title: "Giftwise",
      year: "2026",
      role: {
        de: "Studienprojekt (IU, ISEF01) – fast vollständig selbst entwickelt",
        en: "University project (IU, ISEF01) – almost entirely built by me",
      },
      summary: {
        de: "Geschenkideen übers Jahr sammeln, per Link teilen und Wichteln mit geheimer Auslosung.",
        en: "Collect gift ideas all year, share them via link, and run a Secret Santa with a hidden draw.",
      },
      hook: {
        de: "Die Geheimhaltung beim Wichteln ist über Datenbankrechte abgesichert, nicht nur in der Oberfläche.",
        en: "Secret Santa secrecy is enforced through database permissions, not just in the interface.",
      },
      tags: ["Next.js", "React", "TypeScript", "Supabase", "Tailwind CSS", "Vitest", "Mutation-Tests", "Vercel"],
      liveUrl: "https://gift-wise.de",
      repoUrl: "https://github.com/Projekt-ISEF01-Geschenke-Manager/ISEF01-Geschenke-Manager",
    },
    {
      slug: "lumen",
      title: "Lumen",
      year: "2026",
      role: { de: "Eigenes Projekt", en: "Personal project" },
      summary: {
        de: "Ein ruhiges, dunkles Theme für den Steam-Client mit kinoartigen Spieleseiten.",
        en: "A calm, dark theme for the Steam client with cinematic game pages.",
      },
      hook: {
        de: "Ein bestehendes Produkt so ausarbeiten, dass man es gern benutzt.",
        en: "Refining an existing product until it's a pleasure to use.",
      },
      tags: ["CSS", "JavaScript", "Millennium", "Dev-Tools", "CI"],
      repoUrl: "https://github.com/Jakobhyn/Lumen",
    },
  ],

  contact: {
    title: { de: "Lass uns sprechen.", en: "Let's talk." },
    text: {
      de: "Ob Projekt, Frage oder einfach Austausch – schreib mir.",
      en: "Whether it's a project, a question or just a chat – drop me a line.",
    },
  },
};
