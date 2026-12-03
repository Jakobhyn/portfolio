# Portfolio-Prototyp Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Eine lauffähige, zweisprachige, animierte One-Page-Portfolio-Seite für Jakob Höynck mit allen Abschnitten aus dem Spec, markierten Platzhaltern für noch fehlende Inhalte, deploybar auf Vercel.

**Architecture:** Next.js App Router mit statischem Export. Alle Texte und Daten liegen typisiert in `src/content/`, jede Sektion ist eine eigene Komponente, die nur `Content` für eine Locale bekommt. Bewegung: Lenis (Smooth Scroll) treibt GSAP ScrollTrigger (Pinning), Motion übernimmt Reveals; three.js nur für die Kugel, lazy.

**Tech Stack:** Next.js 16, React 19, TypeScript (strict), Tailwind CSS v4, `motion`, `gsap` (+ScrollTrigger), `lenis`, `three`, `next/font` (Geist, Geist Mono), Vitest + Testing Library, Playwright.

**Spec:** `docs/superpowers/specs/2026-12-03-portfolio-design.md`

## Global Constraints

- Farben: bg `#111211`, ink `#ECECE8`, muted `#9D9E98`, muted-2 `#8A8B85`, line `#262725`, surface `#181917`, accent `#A787F6`. Nur dunkles Theme.
- Schriften: Geist (Text/Überschriften), Geist Mono (Labels).
- Sprachen: Deutsch unter `/` (Standard), Englisch unter `/en`. Jeder sichtbare Text existiert in beiden Sprachen.
- Rechtsseiten: `/impressum`, `/datenschutz`, `/en/imprint`, `/en/privacy`.
- Verboten auf der Seite: SITA, Speedy, OJR, Scaler, EEM und Zielwerte des Arbeitgebers; erfundene Zahlen, Referenzen, Kundenstimmen.
- Fehlende Inhalte sind Platzhalter mit dem Präfix `[PLATZHALTER: …]` bzw. `[PLACEHOLDER: …]`, optisch markiert (gestrichelter Rahmen in Akzentfarbe).
- `prefers-reduced-motion: reduce`: kein Lenis, kein Pinning, keine Reveals, alles sofort sichtbar.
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
  components/motion/SmoothScroll.tsx, Reveal.tsx, useReducedMotion.ts
  components/ui/Placeholder.tsx, LangSwitch.tsx
  components/orb/Orb.tsx, OrbCanvas.tsx, OrbFallback.tsx
  sections/Nav.tsx, Hero.tsx, Marquee.tsx, About.tsx, Workflow.tsx,
           Roles.tsx, Timeline.tsx, Projects.tsx, Contact.tsx, Footer.tsx, LegalPage.tsx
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
- Produces: `<Home locale: Locale />`; `<Placeholder label: string />`; `<LangSwitch locale: Locale />` (Links `/` ↔ `/en/`); Sektions-Anker-IDs `werdegang`, `arbeitsweise`, `koennen`, `projekte`, `kontakt` (in beiden Sprachen gleich).
- `<html lang>`: `de` in Root; EN-Seiten setzen `lang="en"` über eigenes `src/app/en/layout.tsx`.

- [ ] **Step 1: Failing test:** Nav rendert für `de` die Labels „Werdegang, Arbeitsweise, Können, Projekte, Kontakt“ als `href="#…"`; `LangSwitch` für `de` verlinkt auf `/en/`.
- [ ] **Step 2:** Test → FAIL.
- [ ] **Step 3:** Implementieren. Nav: Name mit Akzentpunkt, Links, Button „Kontakt aufnehmen“/„Get in touch“; ab Scroll > 40 px kompakter Hintergrund; unter 768 px Menü-Button mit ausklappender Liste (echter `<button aria-expanded>`). Footer: großer Namensschriftzug, Social-Links, Links zu Impressum/Datenschutz der Locale. LegalPage: Überschrift + Platzhalter für Anschrift und Rechtstext.
- [ ] **Step 4:** Test → PASS; `npm run build` erzeugt `out/en/index.html`, `out/impressum/index.html`, `out/en/privacy/index.html`.
- [ ] **Step 5:** Commit `feat: page shell, routes, nav, footer, legal pages`.

### Task 4: Hero mit Kugel und Statusleiste

**Files:**
- Create: `src/sections/Hero.tsx`, `src/components/orb/Orb.tsx`, `OrbCanvas.tsx`, `OrbFallback.tsx`
- Test: `tests/unit/orb.test.tsx`

**Interfaces:**
- Consumes: `Content.headline`, `Content.statusStrip`.
- Produces: `<Orb />` – wählt Canvas oder Fallback; `hasWebGL(): boolean` exportiert aus `Orb.tsx`.

- [ ] **Step 1: Failing test:** mit `HTMLCanvasElement.prototype.getContext = () => null` rendert `<Orb/>` ein Element mit `data-testid="orb-fallback"`.
- [ ] **Step 2:** Test → FAIL.
- [ ] **Step 3:** Hero nach Entwurf D: Überschrift 2 Zeilen (Zeile 2 in muted-2, Punkt in accent), Lead, zwei Buttons (`#werdegang`, `#arbeitsweise`), Statusleiste dreispaltig unten. `OrbFallback` = SVG aus Entwurf D. `OrbCanvas` = three.js Linien-Kugel (Längen-/Breitenkreise in `#3a3b36`) plus geneigter Ring in accent, dreht langsam, Drehung koppelt leicht an Scroll; per `next/dynamic` mit `ssr:false` geladen; bei reduced motion statisch.
- [ ] **Step 4:** Test → PASS.
- [ ] **Step 5:** Commit `feat: hero with orb and status strip`.

### Task 5: Bewegungs-Infrastruktur, Laufband, Über mich, Rollen, Werdegang, Projekte, Kontakt

**Files:**
- Create: `src/components/motion/SmoothScroll.tsx`, `Reveal.tsx`, `useReducedMotion.ts`, `src/sections/Marquee.tsx`, `About.tsx`, `Roles.tsx`, `Timeline.tsx`, `Projects.tsx`, `Contact.tsx`
- Test: `tests/unit/projects.test.tsx`, `tests/unit/reveal.test.tsx`

**Interfaces:**
- Produces: `<SmoothScroll>{children}</SmoothScroll>` (Lenis-Instanz, `lenis.on("scroll", ScrollTrigger.update)`, `gsap.ticker` treibt `lenis.raf`; inaktiv bei reduced motion); `<Reveal delay?: number>`; `useReducedMotion(): boolean`.
- Consumes: `projectLayout`, `socialLinks`, `Placeholder`.

- [ ] **Step 1: Failing tests:**
  - `Projects` mit 2 Projekten → `data-layout="stack"`; mit 3 → `data-layout="gallery"`.
  - Projekt ohne `image` → kein `<img>`, stattdessen `Placeholder`.
  - `Reveal` rendert Kinder im Server-Markup ohne `opacity:0` (Test: `renderToString(<Reveal>x</Reveal>)` enthält kein `opacity:0`).
- [ ] **Step 2:** Tests → FAIL.
- [ ] **Step 3:** Implementieren: Marquee (Skills, Tempo folgt Scroll-Geschwindigkeit), About (Text + Foto/Platzhalter 4:5), Roles (zwei Spalten, Status „Interne IT: läuft“ mit grünem Punkt), Timeline (vertikale Linie, Stationen mit Reveal), Projects (Karten: Bild, Titel, Jahr, Rolle, Summary, Hook, Tags, Links; Galerie-Modus horizontal gepinnt per ScrollTrigger, unter 768 px und bei reduced motion normale Liste), Contact (große Zeile, E-Mail als Text + Kopieren-Button, Social-Links).
- [ ] **Step 4:** Tests → PASS.
- [ ] **Step 5:** Commit `feat: smooth scroll, reveals and content sections`.

### Task 6: Arbeitsweise – die wandernde Anfrage

**Files:**
- Create: `src/sections/Workflow.tsx`
- Test: `tests/unit/workflow.test.tsx`

**Interfaces:**
- Consumes: `Content.workflow` (5 Schritte), `useReducedMotion`.
- Produces: `activeIndex(progress: number, steps: number): number` (exportiert; `progress` 0..1 → 0..steps-1, geklemmt).

- [ ] **Step 1: Failing test:**
```ts
expect(activeIndex(0, 5)).toBe(0);
expect(activeIndex(0.5, 5)).toBe(2);
expect(activeIndex(1, 5)).toBe(4);
expect(activeIndex(1.4, 5)).toBe(4);
```
- [ ] **Step 2:** Test → FAIL.
- [ ] **Step 3:** Abschnitt ab 768 px per ScrollTrigger gepinnt (`end: "+=250%"`), Fortschrittslinie füllt sich in accent, aktive Station hell hervorgehoben (wie Entwurf B), Stationen davor in accent-Punkten, danach gestrichelt. Links daneben die Überschrift und der Text der aktiven Station. Unter 768 px oder bei reduced motion: einfache vertikale Liste, alle Stationen sichtbar.
- [ ] **Step 4:** Test → PASS.
- [ ] **Step 5:** Commit `feat: pinned workflow section`.

### Task 7: E2E-Checks, SEO, README

**Files:**
- Create: `tests/e2e/site.spec.ts`; Modify: `src/app/layout.tsx` (Metadaten, OG), `README.md`

- [ ] **Step 1: Tests schreiben** (laufen gegen `npx serve out`):
  - DE-Startseite: `html[lang=de]`, `h1` enthält „Ich baue Wirkung“.
  - Klick auf Sprachumschalter → URL `/en/`, `html[lang=en]`.
  - Viewport 360×780: `document.documentElement.scrollWidth <= 360`.
  - `reducedMotion: "reduce"`: Abschnitt `#projekte` und alle Workflow-Stationen sind sichtbar ohne Scrollen-Animation (`toBeVisible` nach `scrollIntoViewIfNeeded`), kein Element mit `position: fixed` aus Pinning (`.pin-spacer` existiert nicht).
  - Keine Konsolenfehler beim Laden.
- [ ] **Step 2:** `npm run build && npm run test:e2e` → zunächst FAIL wo Lücken sind; beheben → PASS.
- [ ] **Step 3:** Metadaten DE/EN (Titel „Jakob Höynck – Product Engineering & IT“), `sitemap.ts`. README: Inhalte in `src/content/content.ts` ändern, neues Projekt hinzufügen (Eintrag + Bild in `public/projects/`), Deployment auf Vercel.
- [ ] **Step 4:** Commit `test: e2e checks; chore: SEO and README`.
