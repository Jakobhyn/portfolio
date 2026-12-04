import type { Metadata } from "next";
import { SITE_URL } from "../../lib/site";
import { fontClasses } from "../fonts";
import "../globals.css";

// Eigenes Root-Layout pro Sprache, damit <html lang> schon im statischen HTML stimmt.
export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: "Jakob Höynck – Product Engineering & IT",
  description: "Persönliches Portfolio von Jakob Höynck: Product Engineering und IT Support.",
};

export default function DeLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="de" className={fontClasses}>
      <body className="min-h-dvh">{children}</body>
    </html>
  );
}
