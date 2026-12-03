# Persönliche Portfolio-Website – Design

Stand: 03.12.2026 · Status: Entwurf zur Freigabe

## 1. Warum und wofür

Ein persönliches Profil im Netz: zeigt, **wer er ist und was er kann**, und dient später auch
für Bewerbungen. Kein Verkauf von Dienstleistungen an Kunden (anders als die Vorlage cwcodes.de).

Ausgangslage:
- Informatik-Studium (IU), Abschluss steht kurz bevor.
- Seit 04.2026 Werkstudent WordPress & Webentwicklung bei Designery Health (Köln, hybrid):
  WordPress-Websites für Arzt- und Zahnarztpraxen, Änderungen über Ticketsystem, Avada, CSS, Helpdesk.
- Ab 01.01.2027: **Product Engineer** und **IT Support** im Unternehmen.

Roter Faden der Seite ist seine Haltung aus der Rollenbeschreibung, übersetzt für Außenstehende:
- **Wirkung statt Wünsche:** Fragt „Was soll danach anders sein?“ statt „Was soll gebaut werden?“
- **KI baut die erste Version, gut wird es durch Detailarbeit:** testen, Lücken finden, UI/UX schärfen.
- **Zuverlässig im Betrieb:** Störungen und Sicherheit gehen vor Features.
- **IT Support:** Niemand wartet lange, Erklären statt nur Lösen, Sicherheit läuft im Alltag mit,
  und das Team merkt die interne IT kaum.

## 2. Ziele, Nicht-Ziele, Anti-Ziele

**Ziele**
- Sehr weiches, hochwertiges Scroll-Erlebnis im Stil von orbt.gg.
- Inhaltlicher Aufbau angelehnt an cwcodes.de, aber mit eigenem Profil.
- Neue Projekte lassen sich ohne Design-Arbeit ergänzen: ein Eintrag in einer Inhaltsdatei.
- Schnell und barrierearm trotz Animationen (Ziel: Lighthouse ≥ 95 in allen Kategorien auf Desktop).

**Nicht-Ziele**
- Kein CMS, kein Login, kein Blog.
- Kein Kontaktformular mit eigenem Backend (Mail-Link und Profile reichen).
- Keine Leistungs- oder Preisseite.

**Anti-Ziele** (auch wenn technisch alles funktioniert, wäre die Seite damit gescheitert)
- Interne Begriffe und Kennzahlen des Arbeitgebers auf der Seite: SITA, Speedy, OJR, Scaler,
  EEM, Zielwerte wie „Wirkung > 8“.
- Erfundene Zahlen, Referenzen oder Kundenstimmen.
- Scroll-Hijacking, bei dem man die Kontrolle verliert, ruckelnde Animationen auf dem Handy,
  oder Inhalte, die ohne JavaScript bzw. mit reduzierter Bewegung unsichtbar bleiben.
- Praxis-Websites von Kunden des Arbeitgebers ohne dessen Freigabe zeigen.

## 3. Look (freigegeben über Entwurf D)

Entwurf: https://claude.ai/artifact/7zVFiu2sSt59MfRW61yaGh, Zeichenfläche „D · Aufbau von A, Farben von B“.

- **Aufbau wie A (orbt-Stil):** sehr große, leichte Überschrift links, zweite Zeile gedämpft,
  Satzzeichen-Akzent; dahinter eine feine Kugel aus Linien mit Orbit-Ring; unten eine Leiste
  „Jetzt / Bald / Ab 01.2027“; feine 1-px-Linien als Gliederung.
- **Farben wie B:** Hintergrund warmes Graphit `#111211`, Text `#ECECE8`, gedämpft `#9D9E98` /
  `#8A8B85`, Linien `#262725`, Flächen `#181917`. **Akzent `#A787F6`** (vom Nutzer gewählt),
  sparsam: Punkte, Ring, aktive Station, Links.
- **Schrift:** Geist (Text und Überschriften) und Geist Mono (kleine Labels), selbst gehostet über `next/font`.
- Nur dunkles Theme.

## 4. Aufbau der Seite (eine Seite, Reihenfolge)

1. **Navigation:** Name mit Akzentpunkt; Werdegang · Arbeitsweise · Können · Projekte · Kontakt;
   Button „Kontakt aufnehmen“. Wird beim Scrollen kompakter; mobil als Menü.
2. **Start:** Überschrift „Ich baue Wirkung. / Nicht nur Wünsche.“, ein Satz darunter, zwei Buttons
   („Werdegang ansehen“, „So arbeite ich“), Kugel als WebGL/Canvas, Leiste Jetzt/Bald/Ab 01.2027.
3. **Laufband:** Fähigkeiten, Geschwindigkeit reagiert auf Scrolltempo.
4. **Über mich:** kurzer Text in der Ich-Form, daneben Foto oder eine Karte mit Kontaktdaten.
5. **So arbeite ich** (Herzstück, eigener Touch): Abschnitt wird fixiert; beim Scrollen wandert
   eine Anfrage durch 5 Stationen: Anfrage → Verstehen (was soll danach anders sein, messbar,
   bestätigt) → Erste Version (KI-gestützt, schnell) → Feinschliff (testen, Lücken, UI/UX) →
   Wirkung (drei Monate später: hat es gewirkt?). Die Fortschrittslinie füllt sich in Akzentfarbe.
6. **Zwei Rollen:** Product Engineering | IT Support, je 3–4 Grundsätze aus der Rollenbeschreibung
   in Alltagssprache. Kleiner Status „Interne IT: läuft“ als Detail.
7. **Werdegang:** Zeitachse Studium → Werkstudent (04.2026) → Abschluss → Product Engineer &
   IT Support (01.2027); Stationen blenden beim Scrollen ein.
8. **Projekte:** große Karten mit Bild, Problem/Lösung in 1–2 Sätzen, Technik-Tags, Links.
   Bei 1–2 Projekten untereinander; ab 3 Projekten automatisch fixierte, horizontal laufende
   Galerie (GSAP ScrollTrigger), wie bei cwcodes.
   - **Giftwise** (gift-wise.de, Studienprojekt IU ISEF01, zu ~99 % selbst entwickelt):
     Geschenkideen übers Jahr sammeln, per Link teilen, Wichteln mit geheimer Auslosung;
     Aufhänger: Geheimhaltung über Datenbankrechte abgesichert. Next.js, React, TypeScript,
     Supabase, Tailwind, Vitest + Mutation-Tests, Vercel.
     Repo: github.com/Projekt-ISEF01-Geschenke-Manager/ISEF01-Geschenke-Manager
   - **Lumen** (eigenes Projekt): ruhiges, dunkles Theme für den Steam-Client mit kinoartigen
     Spieleseiten; Aufhänger: ein bestehendes Produkt so ausarbeiten, dass man es gern benutzt.
     CSS, JavaScript, Millennium, eigene Dev-Tools, Lint + Tests in CI. Repo: github.com/Jakobhyn/Lumen
9. **Kontakt:** große Abschlusszeile, E-Mail (als Text sichtbar und kopierbar), GitHub, LinkedIn.
10. **Footer:** großer Namensschriftzug, Links, Impressum, Datenschutz.

## 5. Bewegung

- Weiches Scrollen mit Lenis, an GSAP ScrollTrigger gekoppelt. Kein Scroll-Hijacking:
  Mausrad, Tastatur und Anker funktionieren normal.
- Einblenden von Abschnitten und Text mit Motion (früher Framer Motion).
- Kugel: dreht sich langsam, reagiert leicht auf Scrollposition; Canvas/WebGL lazy geladen,
  mit statischem SVG als Ersatz.
- `prefers-reduced-motion`: kein Smooth Scroll, keine Fixierungen, alles sofort sichtbar.
- Mobil: Fixierung bei „So arbeite ich“ wird zu einer einfachen senkrechten Abfolge.

## 6. Ansätze (betrachtet)

1. **Selbst programmiert: Next.js + TypeScript + Motion + GSAP + Lenis (gewählt).**
   Sein bekannter Stack (wie Giftwise), volle Kontrolle, die Seite ist selbst ein Arbeitsnachweis,
   kostenloses Hosting auf Vercel, kann komplett von Claude gebaut werden.
2. **Framer (Baukasten):** visuell, Animationen eingebaut, Texte ohne Code änderbar, aber
   Bezahl-Abo für eigene Domain, Claude kann nicht direkt darin bauen, für ein Informatik-Profil
   schwächerer Beleg. Verworfen.
3. **Astro bzw. reines HTML + GSAP:** sehr schnell bzw. ohne Build; für React-artige
   Animationen und leicht erweiterbare Projekte umständlicher. Verworfen.

Vorlage cwcodes.de (Repo sluhtie/portfolio) nutzt Vite + React + Motion + GSAP + three.js;
übernommen wird nur das Prinzip, kein Code und keine Gestaltung.

## 7. Technik (Builder-Entscheidungen, als Vorschlag markiert)

- Next.js (App Router), statischer Export, TypeScript strict, Tailwind v4 mit den Farben aus §3 als Tokens.
- Alle Inhalte in `src/content/*.ts` (Profil, Werdegang, Fähigkeiten, Projekte, Arbeitsweise),
  typisiert; ein neues Projekt = ein neuer Eintrag + Bild in `public/projects/`.
- three.js nur für die Kugel, dynamisch importiert.
- SEO: Titel, Beschreibung, Open-Graph-Bild, `sitemap.xml`.
- Neues GitHub-Repo des Nutzers, Deployment auf Vercel.
- Tests: Vitest für Inhaltslogik (z. B. Galerie ab 3 Projekten), Playwright-Smoke-Test der Seite.

## 8. Antworten des Nutzers (03.12.2026)

- **Name:** Jakob Höynck. Domain noch nicht vorhanden → erst Vercel-Adresse, Domain später.
- **Kontakt:** E-Mail, LinkedIn, GitHub (github.com/Jakobhyn); Instagram vielleicht später
  → als optionales Feld in den Inhalten vorsehen, ausgeblendet solange leer.
- **Sprache:** Deutsch und Englisch, Umschalter DE/EN; Deutsch ist Standard. Routen `/` und `/en`.
- **Impressum und Datenschutz:** ja, je als eigene Seite in beiden Sprachen; Anschrift und
  Rechtstexte als deutlich markierte Platzhalter, bis der Nutzer sie liefert.
- **Foto:** ja, bei „Über mich“; bis es da ist, ein markierter Platzhalter in gleicher Größe.
- **Werdegang:** Quelle ist sein LinkedIn-Profil (für Claude nicht lesbar); Studienbeginn,
  Abschlussdatum und frühere Stationen als markierte Platzhalter in `content`.
- **Bilder:** Lumen- und Giftwise-Screenshots kommen nach dem Prototyp; bis dahin gestaltete Platzhalter.
- **Vorgehen:** zuerst ein lauffähiger Prototyp in einem neuen GitHub-Repo, Inhalte danach verfeinern.
