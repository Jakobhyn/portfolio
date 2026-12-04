# Portfolio-Prototyp Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Eine lauffähige, zweisprachige, animierte One-Page-Portfolio-Seite für Jakob Höynck mit allen Abschnitten aus dem Spec, markierten Platzhaltern für noch fehlende Inhalte, deploybar auf Vercel.

**Architecture:** Next.js App Router mit statischem Export. Alle Texte und Daten liegen typisiert in `src/content/`, jede Sektion ist eine eigene Komponente, die nur `Content` für eine Locale bekommt. Bewegung: Lenis (Smooth Scroll) treibt GSAP ScrollTrigger (Pinning, scrub, Reveals über `useGSAP`); three.js für die Begleiter-Kugel, ein fixierter Canvas über die ganze Seite, lazy.

**Tech Stack:** Next.js 16, React 19, TypeScript (strict), Tailwind CSS v4, `gsap` (+ScrollTrigger, SplitText) mit `@gsap/react`, `lenis`, `three`, `next/font` (Geist, Geist Mono), Vitest + Testing Library, Playwright.

**Spec:** `docs/superpowers/specs/2026-12-03-portfolio-design.md`
**Bewegungs-Drehbuch:** `docs/superpowers/specs/2026-12-04-bewegungs-drehbuch.md` (geht bei Bewegung, Kugel und Abschnittsreihenfolge vor)

> **Überarbeitung 04.12.2026:** Nach dem Bewegungs-Drehbuch angepasst. Neu ist Task 3a
> „Bewegungs-Grundlage“ (vor Task 4). Motion (Framer Motion) entfällt, alles läuft über GSAP.
> Die Kugel ist ein fixierter Begleiter über die ganze Seite. Reihenfolge: Start, Laufband,
> Über mich, Werdegang, Arbeitsweise, Rolle, Projekte, Kontakt. „Zwei Rollen“ wird zum
> technischen Abschnitt „Rolle“. Texte sind aus Sicht ab 01.2027 geschrieben: Product Engineer
> & IT Support ist aktuell, der Werkstudenten-Job Vergangenheit.

## Global Constraints

- Farbwelt nur Graphit mit Lila (keine weiteren Akzentfarben).
- Farben: bg `#111211`, ink `#ECECE8`, muted `#9D9E98`, muted-2 `#8A8B85`, line `#262725`, surface `#181917`, accent `#A787F6`. Nur dunkles Theme.
- Schriften: Geist (Text/Überschriften), Geist Mono (Labels).
- Sprachen: Deutsch unter `/` (Standard), Englisch unter `/en`. Jeder sichtbare Text existiert in beiden Sprachen.
- Rechtsseiten: `/impressum`, `/datenschutz`, `/en/imprint`, `/en/privacy`.
- Verboten auf der Seite: SITA, Speedy, OJR, Scaler, EEM und Zielwerte des Arbeitgebers; erfundene Zahlen, Referenzen, Kundenstimmen.
- Fehlende Inhalte sind Platzhalter mit dem Präfix `[PLATZHALTER: …]` bzw. `[PLACEHOLDER: …]`, optisch markiert (gestrichelter Rahmen in Akzentfarbe).
- `prefers-reduced-motion: reduce`: kein Lenis, kein Pinning, kein scrub, keine Reveals, Kugel als stehendes Bild nur im Start, alles sofort sichtbar.
- Versteckte Startzustände setzt erst das Skript (Klasse `js-motion` an `<html>`).
- Zeitliche Perspektive: Seite geht erst nach dem 01.2027 online. Product Engineer & IT Support ist die aktuelle Rolle, Werkstudent (04.2026 – 12.2026) ist Vergangenheit.
- Kein Inhalt darf ohne JavaScript unsichtbar sein (Reveals starten erst nach Hydration mit `opacity:0`).
- Keine horizontale Scrollleiste bei 360 px Breite.
- Kein Code oder Design aus `sluhtie/portfolio` übernehmen.

## Review Focus

1. **Reduzierte Bewegung:** Nutzer mit `prefers-reduced-motion` sehen alle Inhalte sofort, nichts ist fixiert. → Playwright-Test in Task 7.
2. **Schmale Handys (360 px):** keine horizontale Überbreite, Workflow ohne Pinning als Liste. → Playwright-Test in Task 7.
3. **Leere optionale Felder:** `instagram` leer oder Projekt ohne `image` darf weder Link noch kaputtes Bild erzeugen. → Tests in Task 2 und Task 5.
4. **Sprachwechsel:** Umschalter führt von `/` nach `/en` und zurück, `lang`-Attribut stimmt. → Playwright-Test in Task 7.
5. **WebGL fehlt:** Ohne WebGL zeigt die Kugel das SVG-Fallback statt einer Leerstelle. → Test in Task 4.

---

## File Structure

```
src/
  app/layout.tsx                 Root: Fonts, <html lang>, Metadaten
  app/page.tsx                   DE-Startseite → <Home locale="de"/>
  app/en/page.tsx                EN-Startseite → <Home locale="en"/>
  app/impressum/page.tsx, app/datenschutz/page.tsx
  app/en/imprint/page.tsx, app/en/privacy/page.tsx
  app/sitemap.ts, app/globals.css
  content/types.ts               Typen
  content/content.ts             alle Daten (DE/EN)
  content/select.ts              getContent(locale), projectLayout()
  components/Home.tsx            setzt Sektionen zusammen
  components/motion/tokens.ts, SmoothScroll.tsx, Reveal.tsx, useReducedMotion.ts, ScrollProgress.tsx
  components/ui/Placeholder.tsx, LangSwitch.tsx
  components/orb/Orb.tsx, OrbCanvas.tsx, OrbFallback.tsx, states.ts (Zustände + Interpolation),
                 arcs.ts (Bogen-Auswahl), inertia.ts (Ziehen mit Nachschwingen)
  sections/Nav.tsx, Hero.tsx, Marquee.tsx, About.tsx, Timeline.tsx, Workflow.tsx,
           Role.tsx, Projects.tsx, Contact.tsx, Footer.tsx, LegalPage.tsx
tests/unit/*.test.ts(x)          Vitest
tests/e2e/*.spec.ts              Playwright
```

---

### Task 1: Projektgerüst, Tokens, Schriften

**Files:**
- Create: Next.js-Projekt im Repo-Root (`package.json`, `next.config.ts`, `tsconfig.json`, `src/app/*`), `vitest.config.ts`, `playwright.config.ts`, `.gitignore`, `README.md`
- Create (Regeln wie im Giftwise-Repo): `.github/CODEOWNERS` (`* @Jakobhyn`), `.github/workflows/ci.yml` (Job `ci`: npm ci → lint → test → build, Node 22, auf PR und Push nach `main`), `.github/workflows/security.yml` (Jobs `dependency-audit`: `npm audit --audit-level=high`; `codeql`: javascript-typescript, `security-and-quality`; zusätzlich montags 6 Uhr), `.github/workflows/mutation-testing.yml` (Stryker mit Vitest-Runner, inkrementell mit Cache, PR + Push + wöchentlich), `.github/workflows/changelog.yml` + `CHANGELOG.md` (Eintrag pro gemergtem PR, braucht Secret `CHANGELOG_PAT`), `stryker.config.json` (mutiert `src/content/**` und `src/sections/Workflow.tsx`, `incremental: true`). Script `test:mutation`.
- Arbeit ab hier nur noch per Branch + PR nach `main`.
- Test: `tests/unit/smoke.test.ts`

**Interfaces:**
- Produces: Tailwind-Farben `bg`, `ink`, `muted`, `muted-2`, `line`, `surface`, `accent` (als `@theme`-Tokens `--color-*` in `globals.css`); Font-Variablen `--font-geist`, `--font-geist-mono`; Scripts `dev`, `build`, `test`, `test:e2e`, `lint`.

- [ ] **Step 1:** `npx create-next-app@latest . --ts --tailwind --eslint --app --src-dir --no-import-alias --use-npm` (vorhandenen `docs/`-Ordner behalten). Dependencies: `motion gsap lenis three`, dev: `@types/three vitest @vitejs/plugin-react jsdom @testing-library/react @playwright/test`.
- [ ] **Step 2:** `next.config.ts`: `output: "export"`, `images: { unoptimized: true }`, `trailingSlash: true`.
- [ ] **Step 3:** Tokens aus Global Constraints in `globals.css` (`@theme`), `body` mit `bg-bg text-ink`, Fonts via `next/font/google` (`Geist`, `Geist_Mono`) in `layout.tsx`.
- [ ] **Step 4:** Test `smoke.test.ts`: `expect(1+1).toBe(2)` nur als Pipeline-Check; `npm test` → PASS; `npm run build` → erzeugt `out/index.html`.
- [ ] **Step 5:** Commit `chore: scaffold Next.js app with tokens and fonts`.

### Task 2: Inhaltsmodell und Auswahl-Logik

**Files:**
- Create: `src/content/types.ts`, `src/content/content.ts`, `src/content/select.ts`
- Test: `tests/unit/content.test.ts`

**Interfaces:**
- Produces:
  - `type Locale = "de" | "en"`; `type L10n = { de: string; en: string }`
  - `interface Project { slug: string; title: string; year: string; role: L10n; summary: L10n; hook: L10n; tags: string[]; liveUrl?: string; repoUrl?: string; image?: string }`
  - `interface Station { period: L10n; title: L10n; place: L10n; note?: L10n; placeholder?: boolean }`
  - `interface WorkflowStep { key: string; label: L10n; text: L10n }`
  - `interface Role { title: L10n; principles: L10n[] }`
  - `interface Profile { name: string; location: L10n; email: string; linkedin: string; github: string; instagram?: string; photo?: string }`
  - `interface Content { profile; headline: {line1: string; line2: string; lead: string}; statusStrip: {label: string; text: string}[]; skills: string[]; about: string[]; workflow; roles; timeline; projects; contact: {title: string; text: string} }` – alle Strings bereits in einer Locale aufgelöst.
  - `getContent(locale: Locale): Content`
  - `projectLayout(count: number): "stack" | "gallery"` → `"gallery"` ab 3.
  - `socialLinks(profile: Profile): { label: string; href: string }[]` → lässt leere/fehlende Felder weg.

- [ ] **Step 1: Failing tests**
```ts
test("projectLayout switches at 3", () => {
  expect(projectLayout(2)).toBe("stack");
  expect(projectLayout(3)).toBe("gallery");
});
test("socialLinks skips empty instagram", () => {
  const links = socialLinks({ ...base, instagram: "" });
  expect(links.map(l => l.label)).toEqual(["LinkedIn", "GitHub"]);
});
test("de and en content have same shape", () => {
  const de = getContent("de"), en = getContent("en");
  expect(de.workflow.length).toBe(5);
  expect(en.workflow.length).toBe(de.workflow.length);
  expect(en.projects.map(p => p.slug)).toEqual(["giftwise", "lumen"]);
});
test("no forbidden internal terms", () => {
  const all = JSON.stringify([getContent("de"), getContent("en")]);
  for (const w of ["SITA", "Speedy", "OJR", "Scaler", "EEM"]) expect(all).not.toContain(w);
});
```
- [ ] **Step 2:** `npx vitest run tests/unit/content.test.ts` → FAIL (Module fehlen).
- [ ] **Step 3:** Typen, `select.ts` und `content.ts` schreiben. Inhalte wörtlich aus Spec §1, §4 (Überschrift „Ich baue Wirkung. / Nicht nur Wünsche.“; EN „I build impact. / Not just wishes.“), Workflow-Schritte Anfrage/Verstehen/Erste Version/Feinschliff/Wirkung, Projekte Giftwise und Lumen mit Texten und Links aus Spec §4.8, Name „Jakob Höynck“, `github: "https://github.com/Jakobhyn"`, `linkedin: "https://www.linkedin.com/in/jakob-h%C3%B6ynck-323762264/"`, `email: "[PLATZHALTER: E-Mail]"`, Werdegang-Daten (Studienbeginn, Abschluss, frühere Stationen) als Platzhalter-Stationen.
- [ ] **Step 4:** Tests → PASS.
- [ ] **Step 5:** Commit `feat: typed bilingual content model`.

### Task 3: Seitenrahmen, Routen, Navigation, Footer, Rechtsseiten

**Files:**
- Create: `src/components/Home.tsx`, `src/sections/Nav.tsx`, `src/sections/Footer.tsx`, `src/sections/LegalPage.tsx`, `src/components/ui/LangSwitch.tsx`, `src/components/ui/Placeholder.tsx`, Seiten unter `src/app/` (s. File Structure), `src/app/sitemap.ts`
- Test: `tests/unit/nav.test.tsx`

**Interfaces:**
- Consumes: `getContent`, `socialLinks`, `Locale`.
- Produces: `<Home locale: Locale />`; `<Placeholder label: string />`; `<LangSwitch locale: Locale />` (Links `/` ↔ `/en/`); Sektions-Anker-IDs `werdegang`, `arbeitsweise`, `koennen`, `projekte`, `kontakt` (in beiden Sprachen gleich). *Nachtrag (Task 3a/4):* Anker `rolle` und Menüpunkt „Rolle“/„Role“.
- `<html lang>`: `de` in Root; EN-Seiten setzen `lang="en"` über eigenes `src/app/en/layout.tsx`.

- [ ] **Step 1: Failing test:** Nav rendert für `de` die Labels „Werdegang, Arbeitsweise, Können, Projekte, Kontakt“ als `href="#…"`; `LangSwitch` für `de` verlinkt auf `/en/`.
- [ ] **Step 2:** Test → FAIL.
- [ ] **Step 3:** Implementieren. Nav: Name mit Akzentpunkt, Links, Button „Kontakt aufnehmen“/„Get in touch“; ab Scroll > 40 px kompakter Hintergrund; unter 768 px Menü-Button mit ausklappender Liste (echter `<button aria-expanded>`). Footer: großer Namensschriftzug, Social-Links, Links zu Impressum/Datenschutz der Locale. LegalPage: Überschrift + Platzhalter für Anschrift und Rechtstext.
- [ ] **Step 4:** Test → PASS; `npm run build` erzeugt `out/en/index.html`, `out/impressum/index.html`, `out/en/privacy/index.html`.
- [ ] **Step 5:** Commit `feat: page shell, routes, nav, footer, legal pages`.

### Task 3a: Bewegungs-Grundlage (neu, vor Task 4)

Drehbuch Abschnitte 2, 3, 5, 6.

**Files:**
- Create: `src/components/motion/tokens.ts`, `SmoothScroll.tsx`, `Reveal.tsx`, `useReducedMotion.ts`, `ScrollProgress.tsx`, `src/components/orb/Orb.tsx`, `OrbCanvas.tsx`, `OrbFallback.tsx`, `states.ts`, `arcs.ts`, `inertia.ts`
- Modify: `package.json` (`motion` entfernen, `@gsap/react` hinzufügen), `src/components/Home.tsx` (Kugel fixiert hinter allen Abschnitten, `data-orb` je Abschnitt), `src/app/layout.tsx` (`js-motion`-Klasse per Inline-Skript, Raster-Rauschen)
- Test: `tests/unit/orb-states.test.ts`, `tests/unit/arcs.test.ts`, `tests/unit/inertia.test.ts`, `tests/unit/orb.test.tsx`, `tests/unit/reveal.test.tsx`

**Interfaces:**
- Produces: `tokens` (Kurven, Dauern, Versatz, `scrub: 0.6`, Lenis-Werte); `<SmoothScroll>` (Lenis nur bei Maus/Trackpad, `lenis.on("scroll", ScrollTrigger.update)`, `gsap.ticker` treibt `lenis.raf`; aus bei reduced motion und Touch); `<Reveal>`; `useReducedMotion()`; `<ScrollProgress>` (1-px-Akzentlinie oben).
- Produces: `ORB_STATES: Record<OrbKey, OrbState>` mit `OrbState = {x, y, size, brightness, ring2}`; `interpolate(a, b, t): OrbState`; `stateAt(keys: {top: number; key: OrbKey}[], scrollY: number): OrbState`.
- Produces: `pickArc(points, rotation, rand): [number, number] | null` (nur Land-Punkte auf der Vorderseite); `stepInertia(v, dt, friction): number`.
- Produces: `<Orb />` wählt Canvas oder Fallback; `hasWebGL(): boolean`.

- [ ] **Step 1: Failing tests:**
  - `ORB_STATES` enthält die Werte der Drehbuch-Tabelle (Start x .70/y .50/1.05, Über mich x .86/y .74/.62, Werdegang x .78/.50/.62, Arbeitsweise x .68/.48/.92, Rolle x .50/.52/.90, Projekte y 1.30/.60, Kontakt x .50/y 1.17/1.6).
  - `interpolate(a, b, 0)` = a, `(…, 1)` = b, `(…, 0.5)` = Mittelwert; `stateAt` vor dem ersten Abschnitt = Start, nach dem letzten = Kontakt.
  - `pickArc` liefert nie einen Punkt auf der Rückseite; ohne Land-Punkte vorn `null`.
  - `stepInertia` klingt gegen 0 ab, wechselt nie das Vorzeichen.
  - Ohne WebGL (`getContext = () => null`) rendert `<Orb/>` `data-testid="orb-fallback"`.
  - `renderToString(<Reveal>x</Reveal>)` enthält kein `opacity:0`.
- [ ] **Step 2:** Tests → FAIL.
- [ ] **Step 3:** Implementieren. Kugel nach Drehbuch 3: Fibonacci-Punkte (2 400 / Handy 1 000) mit Land-Textur, Liniengerüst, Orbit-Ring mit Ringpunkt und Kometenschweif, zweiter Ring (über `ring2`), Lichtband, höchstens 4 Bögen (Handy 2), Atmosphäre. Maus: Punkte heben sich im Umkreis 95 px, Ziehen mit Trägheit; Scrolltempo gibt Drehschub. Ein WebGL-Kontext, Pixelverhältnis ≤ 2 (Handy 1.5), Pause bei verborgenem Tab, Punktzahl halbieren bei < 40 fps über 2 s. Reduced motion: stehendes Bild nur im Start, keine Bögen, kein Ziehen.
- [ ] **Step 4:** Tests → PASS; `npm run build` ohne Fehler.
- [ ] **Step 5:** Commit `feat: motion foundation and companion orb`.

### Task 4: Startbereich und Navigation

Drehbuch 4.1 und 4.2. PR #11 wird darauf umgebaut statt gemergt.

**Files:**
- Modify: `src/sections/Hero.tsx`, `src/sections/Nav.tsx`, `src/content/content.ts` (Statusleiste)
- Test: `tests/unit/hero.test.tsx`, `tests/unit/nav.test.tsx`

**Interfaces:**
- Consumes: `Content.headline`, `Content.statusStrip`, `<Orb/>`, `tokens`.

- [ ] **Step 1: Failing tests:**
  - Statusleiste (de) hat drei Einträge in dieser Reihenfolge: „Seit 01.2027“ (Product Engineer & IT Support bei Designery Health, markiert als aktuell), „Davor“ (Werkstudent WordPress & Webentwicklung), „Studium“ (Informatik an der IU); EN entsprechend.
  - Nav (de) enthält „Rolle“ mit `href="#rolle"` zwischen „Arbeitsweise“ und „Können“.
  - Überschrift hat `aria-label` mit dem ganzen Satz, auch wenn sie in Wörter geteilt ist.
- [ ] **Step 2:** Tests → FAIL.
- [ ] **Step 3:** Seitenaufbau nach 4.2 (ca. 2.2 s, nur beim ersten Laden): Punkte fliegen in die Kugel, Ring zeichnet sich, Wörter steigen aus Masken, Akzentpunkt fällt ein, Statusleiste zeichnet sich, Scroll-Hinweis. Wegscrollen: Überschrift Parallax 0.85 und verblasst. Navigation nach 4.1: blendet nach Aufbau ein, ab 80 px kompakt, versteckt beim Runterscrollen, Akzentpunkt unter dem aktiven Abschnitt (Trigger nach den Pins anlegen). Eckmarken nur hier und in der Arbeitsweise.
- [ ] **Step 4:** Tests → PASS.
- [ ] **Step 5:** Commit `feat: hero load sequence and navigation motion`.

### Task 5: Abschnitte & Bewegung

Drehbuch 4.3–4.5 und 4.7–4.10, in der Reihenfolge Laufband, Über mich, Werdegang, (Arbeitsweise aus Task 6), Rolle, Projekte, Kontakt, Footer.

**Files:**
- Create: `src/sections/Marquee.tsx`, `About.tsx`, `Timeline.tsx`, `Role.tsx`, `Projects.tsx`, `Contact.tsx`
- Modify: `src/content/types.ts`, `src/content/content.ts`, `src/content/select.ts` (`roles` → `currentRole`), `src/sections/Footer.tsx`
- Test: `tests/unit/projects.test.tsx`, `tests/unit/role.test.tsx`, `tests/unit/content.test.ts`

**Interfaces:**
- Produces (Inhalt): `currentRole: { since: L10n; title: L10n; lead: L10n; goal: L10n; steps: L10n[]; stack: string[]; priority: L10n; principles: L10n[]; services: { name: L10n; text: L10n }[] }` ersetzt `roles`.
- Consumes: `projectLayout`, `socialLinks`, `Placeholder`, `Reveal`, `tokens`.

- [ ] **Step 1: Failing tests:**
  - `Projects` mit 2 Projekten → `data-layout="stack"`; mit 3 → `data-layout="gallery"`; Projekt ohne `image` → `Placeholder` statt `<img>`.
  - Werdegang: Station Werkstudent hat Zeitraum „04.2026 – 12.2026“, Product Engineer & IT Support ist die aktuelle Station („seit 01.2027“).
  - `Role` rendert Editor (Code aus `currentRole`), Terminal mit genau `principles.length` bestandenen Tests und „… bestanden“, Status mit allen `services` und „läuft“; im Server-Markup ist alles sichtbar (kein `clip-path`, kein `opacity:0`).
  - Kein Text im Rollen-Abschnitt enthält Prozentwerte oder Zahlen außer Datum und Testanzahl.
- [ ] **Step 2:** Tests → FAIL.
- [ ] **Step 3:** Implementieren:
  - Laufband (4.3): zwei Reihen gegenläufig, Tempo folgt Scrollgeschwindigkeit, Richtungsumkehr.
  - Über mich (4.4): Fließtext aus Sicht ab 01.2027, Wort für Wort heller (scrub), Karte mit Parallax 0.9. Keine Icon-Kapseln.
  - Werdegang (4.5): senkrechte Linie füllt sich, Stationen springen auf Akzent, aktuelle pulsiert.
  - Rolle (4.7): drei Fenster (Editor `rolle.ts` tippt sich mit Cursor, Terminal `npm test`, Status IT Support mit 24 Balken je Dienst) an einer scrub-Zeitleiste; unter 900 px untereinander. Stack vorher mit der echten Rolle abgleichen.
  - Projekte (4.8): Bildmaske öffnet sich von unten; ab 3 Projekten gepinnte Galerie, unter 768 px Liste.
  - Kontakt (4.9): Zeile setzt sich Wort für Wort zusammen, Kugel geht unten auf, E-Mail kopieren.
  - Footer (4.10): Namensschriftzug schiebt sich aus der Maske, ohne Umbruch.
- [ ] **Step 4:** Tests → PASS.
- [ ] **Step 5:** Commit `feat: content sections with scroll motion`.

### Task 6: Arbeitsweise – die wandernde Anfrage

Drehbuch 4.6.

**Files:**
- Create: `src/sections/Workflow.tsx`
- Test: `tests/unit/workflow.test.tsx`

**Interfaces:**
- Consumes: `Content.workflow` (5 Schritte), `useReducedMotion`, Kugel-Zustand `arbeitsweise` (Ringpunkt-Steuerung).
- Produces: `activeIndex(progress: number, steps: number): number` (exportiert; `progress` 0..1 → 0..steps-1, geklemmt); `ringAngle(progress: number, steps: number): number` (Winkel des Ringpunkts zur Station).

- [ ] **Step 1: Failing test:**
```ts
expect(activeIndex(0, 5)).toBe(0);
expect(activeIndex(0.5, 5)).toBe(2);
expect(activeIndex(1, 5)).toBe(4);
expect(activeIndex(1.4, 5)).toBe(4);
const angles = [0, 0.25, 0.5, 0.75, 1].map((p) => ringAngle(p, 5));
expect(angles).toEqual([...angles].sort((x, y) => x - y)); // steigt monoton
expect(new Set(angles).size).toBe(5); // fünf verschiedene Haltepunkte
```
- [ ] **Step 2:** Test → FAIL.
- [ ] **Step 3:** Ab 768 px fixiert für ca. 5 Bildschirmhöhen. Zähler 01–05 rollt, Text über Masken. Kugel rechts der Mitte (x .68), **der Ringpunkt ist die Anfrage** und wandert zu fünf Haltepunkten, erreichte leuchten. Fortschrittslinie unten, sanftes Einrasten (eigener Snap über Lenis `scrollTo`). Station 5: Kugel leuchtet einmal auf. Unter 768 px oder bei reduced motion: senkrechte Liste, alle Stationen sichtbar.
- [ ] **Step 4:** Test → PASS.
- [ ] **Step 5:** Commit `feat: pinned workflow with travelling request`.

### Task 7: E2E-Checks, SEO, README

**Files:**
- Create: `tests/e2e/site.spec.ts`; Modify: `src/app/layout.tsx` (Metadaten, OG), `README.md`

- [ ] **Step 1: Tests schreiben** (laufen gegen `npx serve out`):
  - DE-Startseite: `html[lang=de]`, `h1` enthält „Ich baue Wirkung“.
  - Klick auf Sprachumschalter → URL `/en/`, `html[lang=en]`.
  - Viewport 360×780: `document.documentElement.scrollWidth <= 360`.
  - Bildschirmfotos an festen Scrollpunkten (Start, Mitte Arbeitsweise, Ende Rolle, Kontakt) bei 1440 und 390 px.
  - Ohne JavaScript ist jeder Abschnittstext sichtbar.
  - `reducedMotion: "reduce"`: Abschnitt `#projekte`, der Rollen-Abschnitt komplett und alle Workflow-Stationen sind sichtbar ohne Scrollen-Animation (`toBeVisible` nach `scrollIntoViewIfNeeded`), kein Element mit `position: fixed` aus Pinning (`.pin-spacer` existiert nicht).
  - Keine Konsolenfehler beim Laden.
- [ ] **Step 2:** `npm run build && npm run test:e2e` → zunächst FAIL wo Lücken sind; beheben → PASS.
- [ ] **Step 3:** Metadaten DE/EN (Titel „Jakob Höynck – Product Engineering & IT“), `sitemap.ts`. README: Inhalte in `src/content/content.ts` ändern, neues Projekt hinzufügen (Eintrag + Bild in `public/projects/`), Deployment auf Vercel.
- [ ] **Step 4:** Leistung: Playwright-Trace beim Durchscrollen, keine langen Frames; Lighthouse ≥ 95.
- [ ] **Step 5:** Commit `test: e2e checks; chore: SEO and README`.
