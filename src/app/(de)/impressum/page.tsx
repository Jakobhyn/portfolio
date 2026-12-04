import type { Metadata } from "next";
import { LegalPage } from "../../../sections/LegalPage";

export const metadata: Metadata = {
  title: "Impressum – Jakob Höynck",
  robots: { index: false },
  alternates: { languages: { de: "/impressum/", en: "/en/imprint/" } },
};

export default function Page() {
  return <LegalPage locale="de" page="imprint" />;
}
