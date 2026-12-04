/** Schlüssel in localStorage für die per Umschalter gewählte Sprache. */
export const LANG_STORAGE_KEY = "lang";

/**
 * Entscheidet beim Besuch der deutschen Startseite, ob nach `/en/` weitergeleitet wird.
 * Eine gespeicherte Wahl ("de"/"en") gewinnt immer; sonst zählt die erste Browsersprache.
 *
 * Wird als Quelltext in ein Inline-Skript eingebettet (siehe LangRedirect) und darf
 * deshalb nichts außerhalb der Funktion verwenden.
 */
export function shouldRedirectToEn(languages: readonly string[], stored: string | null): boolean {
  if (stored === "de") return false;
  if (stored === "en") return true;
  const first = languages[0];
  if (!first) return false;
  return !first.toLowerCase().startsWith("de");
}
