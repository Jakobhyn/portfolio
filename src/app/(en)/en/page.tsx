import type { Metadata } from "next";
import { Home } from "../../../components/Home";

export const metadata: Metadata = {
  alternates: { canonical: "/en/", languages: { de: "/", en: "/en/" } },
};

export default function Page() {
  return <Home locale="en" />;
}
