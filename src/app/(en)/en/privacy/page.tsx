import type { Metadata } from "next";
import { LegalPage } from "../../../../sections/LegalPage";

export const metadata: Metadata = {
  title: "Privacy – Jakob Höynck",
  robots: { index: false },
  alternates: { languages: { de: "/datenschutz/", en: "/en/privacy/" } },
};

export default function Page() {
  return <LegalPage locale="en" page="privacy" />;
}
