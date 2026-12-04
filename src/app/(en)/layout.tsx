import type { Metadata } from "next";
import { MotionFlag } from "../../components/MotionFlag";
import { SITE_URL } from "../../lib/site";
import { fontClasses } from "../fonts";
import "../globals.css";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: "Jakob Höynck – Product Engineering & IT",
  description: "Personal portfolio of Jakob Höynck: product engineering and IT support.",
};

export default function EnLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={fontClasses} suppressHydrationWarning>
      <head>
        <MotionFlag />
      </head>
      <body className="min-h-dvh">{children}</body>
    </html>
  );
}
