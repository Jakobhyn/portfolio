import type { Metadata } from "next";
import { LegalPage } from "../../../../sections/LegalPage";

export const metadata: Metadata = {
  title: "Imprint – Jakob Höynck",
  robots: { index: false },
  alternates: { languages: { de: "/impressum/", en: "/en/imprint/" } },
};

export default function Page() {
  return <LegalPage locale="en" page="imprint" />;
}
