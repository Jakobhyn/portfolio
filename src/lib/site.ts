import type { Locale } from "../content/types";

/**
 * Basis-URL der Seite für Sitemap und Open Graph. Auf Vercel kommt sie aus
 * `VERCEL_PROJECT_PRODUCTION_URL`; mit eigener Domain `NEXT_PUBLIC_SITE_URL` setzen.
 */
export const SITE_URL =
  process.env.NEXT_PUBLIC_SITE_URL ??
  (process.env.VERCEL_PROJECT_PRODUCTION_URL
    ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
    : "http://localhost:3000");

export type PageKey = "home" | "imprint" | "privacy";

export const routes: Record<Locale, Record<PageKey, string>> = {
  de: { home: "/", imprint: "/impressum/", privacy: "/datenschutz/" },
  en: { home: "/en/", imprint: "/en/imprint/", privacy: "/en/privacy/" },
};

export const otherLocale = (locale: Locale): Locale => (locale === "de" ? "en" : "de");
