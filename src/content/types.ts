export type Locale = "de" | "en";

/** Ein Text in beiden Sprachen. */
export type L10n = { de: string; en: string };

export interface Project {
  slug: string;
  title: string;
  year: string;
  role: L10n;
  summary: L10n;
  hook: L10n;
  tags: string[];
  liveUrl?: string;
  repoUrl?: string;
  /** Pfad unter `public/`, z. B. `/projects/giftwise.png`. Fehlt er, zeigt die Seite einen Platzhalter. */
  image?: string;
}

export interface Station {
  period: L10n;
  title: L10n;
  place: L10n;
  note?: L10n;
  /** true, solange Angaben dieser Station noch Platzhalter sind. */
  placeholder?: boolean;
}

export interface WorkflowStep {
  key: string;
  label: L10n;
  text: L10n;
}

export interface Role {
  title: L10n;
  principles: L10n[];
}

export interface Profile {
  name: string;
  location: L10n;
  email: string;
  linkedin: string;
  github: string;
  /** Optional; leer oder fehlend = kein Link. */
  instagram?: string;
  photo?: string;
}

/** Rohdaten: alle sichtbaren Texte in beiden Sprachen. */
export interface ContentSource {
  profile: Profile;
  headline: { line1: L10n; line2: L10n; lead: L10n };
  /** Statusleiste im Startbereich; `current` markiert die laufende Station. */
  statusStrip: { label: L10n; text: L10n; current?: boolean }[];
  skills: string[];
  about: L10n[];
  workflow: WorkflowStep[];
  roles: Role[];
  timeline: Station[];
  projects: Project[];
  contact: { title: L10n; text: L10n };
}

export type ResolvedProfile = Omit<Profile, "location"> & { location: string };

export interface ResolvedProject extends Omit<Project, "role" | "summary" | "hook"> {
  role: string;
  summary: string;
  hook: string;
}

export interface ResolvedStation {
  period: string;
  title: string;
  place: string;
  note?: string;
  placeholder?: boolean;
}

export interface ResolvedWorkflowStep {
  key: string;
  label: string;
  text: string;
}

export interface ResolvedRole {
  title: string;
  principles: string[];
}

/** Inhalte für genau eine Sprache – alle Strings sind bereits aufgelöst. */
export interface Content {
  profile: ResolvedProfile;
  headline: { line1: string; line2: string; lead: string };
  statusStrip: { label: string; text: string; current?: boolean }[];
  skills: string[];
  about: string[];
  workflow: ResolvedWorkflowStep[];
  roles: ResolvedRole[];
  timeline: ResolvedStation[];
  projects: ResolvedProject[];
  contact: { title: string; text: string };
}
