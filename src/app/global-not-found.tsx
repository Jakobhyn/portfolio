import type { Metadata } from "next";
import Link from "next/link";
import { fontClasses } from "./fonts";
import "./globals.css";

export const metadata: Metadata = {
  title: "404 – Jakob Höynck",
  robots: { index: false },
};

// Zweisprachig, weil es bei zwei Root-Layouts nur eine 404-Seite gibt.
export default function GlobalNotFound() {
  return (
    <html lang="de" className={fontClasses}>
      <body className="min-h-dvh">
        <main className="mx-auto flex min-h-dvh max-w-3xl flex-col justify-center px-5 md:px-8">
          <p className="font-mono text-xs uppercase tracking-widest text-muted-2">404</p>
          <h1 className="mt-4 text-5xl font-light tracking-tight">
            Seite nicht gefunden<span className="text-accent">.</span>
          </h1>
          <p lang="en" className="mt-3 text-lg text-muted">
            Page not found.
          </p>
          <div className="mt-10 flex gap-4 text-sm">
            <Link href="/" className="rounded-full bg-ink px-4 py-2 font-medium text-bg hover:bg-accent">
              Zur Startseite
            </Link>
            <Link href="/en/" lang="en" className="rounded-full border border-line px-4 py-2 text-muted hover:text-ink">
              Back to home
            </Link>
          </div>
        </main>
      </body>
    </html>
  );
}
