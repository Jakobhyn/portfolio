import type { Metadata } from "next";
import { LegalPage } from "../../../sections/LegalPage";

export const metadata: Metadata = {
  title: "Datenschutz – Jakob Höynck",
  robots: { index: false },
  alternates: { languages: { de: "/datenschutz/", en: "/en/privacy/" } },
};

export default function Page() {
  return <LegalPage locale="de" page="privacy" />;
}
