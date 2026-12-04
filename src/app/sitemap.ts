import type { MetadataRoute } from "next";
import { SITE_URL } from "../lib/site";

// Für den statischen Export (output: "export") ausdrücklich statisch.
export const dynamic = "force-static";

// Nur die Startseiten; Impressum und Datenschutz sind auf noindex.
export default function sitemap(): MetadataRoute.Sitemap {
  return [
    {
      url: `${SITE_URL}/`,
      alternates: { languages: { de: `${SITE_URL}/`, en: `${SITE_URL}/en/` } },
    },
    {
      url: `${SITE_URL}/en/`,
      alternates: { languages: { de: `${SITE_URL}/`, en: `${SITE_URL}/en/` } },
    },
  ];
}
