import type { Metadata } from "next";
import { Home } from "../../components/Home";
import { LangRedirect } from "../../components/LangRedirect";

export const metadata: Metadata = {
  alternates: { canonical: "/", languages: { de: "/", en: "/en/" } },
};

export default function Page() {
  return (
    <>
      <LangRedirect />
      <Home locale="de" />
    </>
  );
}
