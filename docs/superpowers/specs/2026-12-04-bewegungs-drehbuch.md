# Bewegungs-Drehbuch – Ergänzung zur Spec

Ergänzt Abschnitt 5 („Bewegung“) von `2026-12-03-portfolio-design.md`. Dort stand nur *dass*
sich etwas bewegt. Hier steht *was*, *wann*, *wie lange* und *was ohne Bewegung passiert*.
Erst nach Freigabe werden Plan und Issues #4–#7 angepasst.

Anlass: Der erste Startbereich (PR #11) war zu statisch. Die Kugel stand nur rechts und drehte
sich. orbt.gg wirkt lebendig, weil **ein Objekt die ganze Seite begleitet** und jeder Abschnitt
es anders zeigt. Das übernehmen wir als Prinzip, nicht als Kopie: eigene Kugel, eigene Farben,
eigene Abschnitte, eigene Texte.

**Stand nach der Vorschau (04.12.2026):** Die Entscheidungen aus der klickbaren Vorschau sind
eingearbeitet: lebendigere Kugel, Graphit mit Lila als einzige Farbwelt, Werdegang vor
„So arbeite ich“, ein eigener technischer Abschnitt für die neue Rolle. Ausprobiert und
verworfen: Farb-Looks (bunt, nacht, hell), Icon-Kapseln im Fließtext von „Über mich“, die vier
alternativen Leitideen (die Vorschau „Original“ mit Scroll-Begleiter hat gewonnen).

**Zeitliche Perspektive:** Die Seite geht erst online, wenn die neue Stelle begonnen hat. Alle
Texte sind daher so geschrieben, als liefe sie schon: Product Engineer & IT Support ist die
**aktuelle** Rolle (seit 01.2027), der Werkstudenten-Job (WordPress & Webentwicklung,
04.2026 – 12.2026) ist **Vergangenheit**. Das gilt für Statusleiste, Über mich, Werdegang und
den Rollen-Abschnitt.

## 1. Leitidee

**Die Kugel ist der rote Faden.** Sie wird beim Laden aufgebaut und bleibt danach als fixierter
Hintergrund auf der ganzen Seite. Jeder Abschnitt hat einen „Zustand“ der Kugel (Position,
Größe, Drehung, Ring, Helligkeit). Beim Scrollen gleitet sie von Zustand zu Zustand. Inhalt
liegt immer davor und bleibt lesbar.

Drei Regeln, damit es hochwertig bleibt und nicht überladen:

1. **Ein Hauptmoment pro Abschnitt.** Nicht jedes Element bekommt eine Animation.
2. **Scrollen steuert, nichts läuft weg.** Bewegungen sind an die Scrollposition gekoppelt
   (scrub) oder laufen einmal kurz ab. Niemand wartet auf eine Animation, um lesen zu können.
3. **Ohne Bewegung ist alles da.** Ohne JavaScript, mit `prefers-reduced-motion` oder auf
   schwachen Geräten ist jeder Text sofort sichtbar.

## 2. Werkzeuge

| Zweck | Werkzeug | Warum |
|---|---|---|
| Weiches Scrollen | **Lenis** | Leicht, behält natives Scrollen (Mausrad, Tastatur, Anker, Scrollbar). |
| Scroll-Kopplung, Fixieren, Zeitleisten | **GSAP + ScrollTrigger** (`@gsap/react`, `useGSAP`) | Ein Werkzeug für alles; seit 2025 frei nutzbar. |
| Text in Wörter/Zeilen teilen | **GSAP SplitText** | Teilt barrierearm (`aria-label` bleibt am Element). |
| Kugel | **three.js** (wie bisher), ein einziger WebGL-Kontext | Punkte und Linien auf der GPU, flüssig auch bei vielen Teilchen. |

**Änderung gegenüber Spec 5:** Motion (Framer Motion) entfällt. Alles läuft über GSAP, damit
Einblenden, Fixieren und Kugel dieselbe Zeitbasis haben und keine zwei Bibliotheken
konkurrieren.

Gemeinsame Werte (in `src/components/motion/tokens.ts`):

- Kurven: `ease.out = "power3.out"` (Einblenden), `ease.inOut = "power2.inOut"` (Kugelwechsel),
  `ease.none` für alles, was scrub nutzt.
- Dauern: kurz 0.4 s (Hover, Navigation), mittel 0.8 s (Text), lang 1.6 s (Aufbau der Kugel).
- Versatz zwischen Wörtern 0.04 s, zwischen Zeilen/Karten 0.08 s.
- Scrub-Glättung `scrub: 0.6`.
- Lenis: `lerp: 0.1`, `wheelMultiplier: 1`, Touch: natives Scrollen (kein Lenis auf Touch).

## 3. Die Kugel („Begleiter“)

**Aussehen**, weiterentwickelt aus Entwurf D:

- Oberfläche aus **Punkten** (ca. 2 400 auf dem Desktop, 1 000 auf dem Handy), gleichmäßig
  verteilt (Fibonacci-Kugel), Farbe `#9D9E98`, Punkte auf der Rückseite gedimmt (Tiefe).
- Darüber das feine Liniengerüst aus Entwurf D (Längen- und Breitenkreise, `#3a3b36`), sehr
  zurückhaltend.
- **Orbit-Ring** in Akzent `#A787F6` mit einem hellen Punkt, der kreist. Dazu ein zweiter,
  schwächerer Ring mit anderer Neigung, der erst ab „So arbeite ich“ erscheint.
- Leichtes Leuchten am Ringpunkt (additive Überblendung, kein Bloom-Pass, um Leistung zu sparen).
  Der Ringpunkt zieht einen kurzen **Kometenschweif** hinter sich her.

**Was die Kugel lebendig macht** (aus der Vorschau, alles in Graphit und Lila):

- **Landmassen:** Die Punkte haben eine Textur aus weichem Rauschen. „Land“-Punkte sind etwas
  größer und heller, „Wasser“-Punkte kleiner und dunkler. Keine echte Weltkarte, nur Struktur.
- **Lichtband:** Ein schmaler, heller Streifen läuft langsam über die Breitengrade und hebt die
  Punkte darunter kurz an.
- **Bögen:** Höchstens 4 gleichzeitig. Ein Bogen spannt sich zwischen zwei Land-Punkten auf der
  Vorderseite (Kugel-Interpolation, leicht über der Oberfläche), lebt ca. 3.2 s, zeichnet sich
  auf und blendet aus. Steht für „Verbindungen“, ohne etwas zu behaupten.
- **Atmosphäre:** Ein weicher Lila-Schein am Rand der Kugel, innen ein sehr schwaches Glühen.
- **Maus (nur bei Maus, nicht auf Touch):** Punkte im Umkreis von ca. 95 px um den Zeiger heben
  sich leicht und färben sich zum Akzent. Die Kugel lässt sich **ziehen und drehen**, mit
  Nachschwingen (Trägheit). Kippen begrenzt auf wenige Grad.
- **Scrolltempo** gibt der Drehung einen kurzen Schub, der wieder abklingt.

**Zustände je Abschnitt** (Desktop; x/y in Prozent des Bildschirms, Größe = Kugeldurchmesser
relativ zur Bildschirmhöhe):

Reihenfolge der Abschnitte: Start, Laufband, Über mich, **Werdegang**, So arbeite ich,
**Neue Rolle**, Projekte, Kontakt, Footer.

| Abschnitt | Position | Größe | Helligkeit | Was passiert |
|---|---|---|---|---|
| Start | rechts, x 70 %, y 50 % | 1.05 | 100 % | Aufbau beim Laden (siehe 4.2), dann langsames Drehen. |
| Laufband / Über mich | rechts unten, x 86 %, y 74 % | 0.62 | 50 % | Tritt zurück. |
| Werdegang | rechts, x 78 %, y 50 % | 0.62 | 75 % | Dreht sich mit dem Scrollen weiter, zweiter Ring halb sichtbar. |
| So arbeite ich | rechts der Mitte, x 68 %, y 48 % | 0.92 | 100 % | Hauptauftritt: der Ringpunkt ist „die Anfrage“ und läuft durch 5 Stationen auf dem Ring (siehe 4.6). Rechts der Mitte, damit links Platz für Zähler und Text bleibt. |
| Neue Rolle | Mitte, x 50 %, y 52 % | 0.9 | 38 % | Zweiter Ring voll sichtbar; die Kugel ist nur Hintergrund hinter den Fenstern. |
| Projekte | aus dem Bild nach unten, y 130 % | 0.6 | 15 % | Tritt fast ganz zurück, Bilder haben Vorrang. |
| Kontakt | Mitte unten, halb angeschnitten, Mittelpunkt x 50 %, y 117 % | 1.6 | 85 % | Großer Abschluss, „geht auf wie ein Planet am Horizont“, ohne den Text zu verdecken. |

Übergänge zwischen Zuständen sind an die Scrollposition gekoppelt (scrub, `ease.inOut`): wer
zurückscrollt, sieht die Kugel zurückwandern.

## 4. Drehbuch je Abschnitt

### 4.1 Navigation

- Beim Laden: blendet nach dem Kugel-Aufbau ein (0.6 s, von y −8 px).
- Nach 80 px Scrollen: wird kompakter (Höhe 72 → 56 px, Hintergrund `#111211` mit 80 %
  Deckkraft und Unschärfe), 0.4 s.
- Beim Runterscrollen schiebt sie sich weg, beim Hochscrollen kommt sie wieder (0.4 s).
- Aktiver Abschnitt: Akzentpunkt unter dem Menüeintrag gleitet zum aktuellen Abschnitt.

### 4.2 Start (Seitenaufbau, einmalig, ca. 2.2 s)

| Zeit | Was |
|---|---|
| 0.0 s | Seite dunkel, nur Hintergrund. |
| 0.0–1.6 s | Punkte fliegen aus einer weiten, zufälligen Wolke in ihre Kugelpositionen (`power3.out`), gleichzeitig Drehung von 40 ° auf 0 °. |
| 0.6–1.4 s | Ring zeichnet sich von 0 auf 100 % (Linienlänge), dann startet der Ringpunkt. |
| 0.5–1.3 s | Überschrift Zeile 1, dann Zeile 2: Wörter steigen aus einer Maske (y 100 % → 0), Versatz 0.04 s. Der Akzentpunkt „fällt“ zuletzt mit kleinem Nachfedern ein. |
| 1.1–1.7 s | Ortszeile, Satz und Buttons blenden ein (Deckkraft + y 12 px). |
| 1.4–2.2 s | Statusleiste: die 1-px-Linie zeichnet sich von links nach rechts, dann die drei Einträge nacheinander (Seit 01.2027 · Davor · Studium). Der Akzentpunkt „Seit 01.2027“ pulsiert danach ruhig (alle 2.4 s). |
| ab 2.2 s | Unten ein kleiner Scroll-Hinweis: eine 1-px-Linie, durch die ein Punkt nach unten läuft (Schleife). Verschwindet beim ersten Scrollen. |

Beim Wegscrollen aus dem Start (scrub): die Überschrift läuft leicht schneller nach oben als
der Rest (Parallax 0.85) und verblasst, die Kugel wandert in den nächsten Zustand.

Der Aufbau läuft nur beim ersten Laden. Wer mit Anker direkt weiter unten einsteigt, sieht
sofort den passenden Zustand.

### 4.3 Laufband (Fähigkeiten)

- Läuft endlos von rechts nach links, Grundtempo ca. 40 px/s.
- Scrolltempo beschleunigt es (bis Faktor 4) und kehrt bei Hochscrollen die Richtung um,
  danach federt es auf das Grundtempo zurück.
- Zwei Reihen in Gegenrichtung, die zweite gedämpft.

### 4.4 Über mich

- Der Text wird **Wort für Wort heller**, gekoppelt an das Scrollen (von `#3a3b36` zu `#ECECE8`,
  scrub). Man „liest“ ihn mit dem Daumen frei.
- Die Kontaktkarte daneben gleitet etwas langsamer mit (Parallax 0.9).
- Bewusst ruhig gehalten. Icon-Kapseln im Text wurden ausprobiert und verworfen.

### 4.5 Werdegang

Steht vor „So arbeite ich“: erst wer, dann wie.

- Eine senkrechte 1-px-Linie füllt sich beim Scrollen in Akzent (scrub).
- Jede Station blendet ein, sobald die Linie sie erreicht; der Punkt der Station springt von
  Linienfarbe auf Akzent.
- Die aktuelle Station (01.2027) hat den gleichen ruhigen Puls wie in der Statusleiste.

### 4.6 So arbeite ich (Herzstück, fixiert)

- Der Abschnitt wird fixiert für ca. **5 Bildschirmhöhen** Scrollweg (eine pro Station).
- Links ein großer Zähler **01 – 05** (hier echte Reihenfolge, deshalb Nummern), darunter der
  Stationsname und 1–2 Sätze. Beim Stationswechsel rollt die Zahl nach oben weg, die neue kommt
  von unten (0.5 s), der Text blendet über Masken neu ein.
- Die Kugel steht rechts der Mitte; **der Ringpunkt ist die Anfrage** und wandert über den Ring zu
  fünf markierten Haltepunkten. Erreichte Haltepunkte leuchten in Akzent.
- Unten eine Fortschrittslinie, die sich in Akzentfarbe füllt, mit fünf Markierungen.
- Leichtes Einrasten auf die Stationen (`snap` auf 1/4-Schritte, kurz und sanft), damit man
  nicht zwischen zwei Stationen hängen bleibt. Kein Zwang: wer schnell scrollt, kommt durch.
- Station 5 „Wirkung“: die Kugel leuchtet einmal auf (Helligkeit +30 %, 0.6 s), dann löst sich
  die Fixierung.

### 4.7 Aktuelle Rolle: Product Engineer & IT Support (seit 01.2027)

Ersetzt den Abschnitt „Zwei Rollen“. Die neue Stelle ist vor allem Software-Entwicklung, deshalb
ist der Abschnitt wie ein Entwickler-Arbeitsplatz gestaltet. Eigener Menüpunkt „Rolle“
(Anker `#rolle`).

- Kopf: „Seit Januar 2027 · Designery Health“, Überschrift „Product Engineer & IT Support.“, ein Satz dazu.
- Drei Fenster im Stil eines Editors (Fensterleiste mit drei Punkten, Reitern, Geist Mono):
  1. **Editor `rolle.ts`** (volle Breite): die Rolle als TypeScript-Objekt (Titel, Ziel,
     Ablauf, Stack, Vorrang, `satisfies Rolle`) mit Syntaxfarben in Graphit und Lila.
     **Der Code tippt sich Zeile für Zeile beim Scrollen** (scrub, Maske von links in Schritten
     wie Anschläge), ein blinkender Akzent-Cursor folgt.
  2. **Terminal `npm test`** (links unten): danach erscheinen die vier Arbeitsgrundsätze als
     Tests, jeder mit einem Haken, der kurz aufspringt; am Ende „Tests 4 bestanden“.
  3. **Status · IT Support** (rechts unten): Helpdesk, Wissen, Sicherheit, Interne IT als
     laufende Dienste. Pro Dienst füllt sich eine Leiste aus 24 Balken, dann erscheint „läuft“.
     Oben „alle Dienste laufen“ mit ruhig pulsierendem Punkt.
- Alles hängt an **einer** Zeitleiste über den Abschnitt (Editor → Terminal → Status). Die
  Fenster selbst steigen einmalig leicht versetzt ein (y 40 px, 0.12 s Versatz).
- **Keine erfundenen Zahlen:** keine Uptime-Prozente, keine Ticketzahlen. Die Balken sind
  Gestaltung, nicht Messwerte.
- Der Stack im Code wird vor dem Bau mit der echten Rolle abgeglichen.
- Ohne Bewegung: Code, Tests und Status stehen vollständig da, kein Cursor.
- Handy: Fenster untereinander, Code-Schrift 12 px, Zeilen dürfen seitlich scrollen (ohne
  sichtbare Scrollleiste).

### 4.8 Projekte

- Bei 1–2 Projekten: Karten untereinander. Das Bild in der Karte startet leicht vergrößert
  (1.08) und hinter einer Maske, die sich beim Hereinscrollen von unten öffnet (scrub).
- Ab 3 Projekten: fixierte, horizontal laufende Galerie (wie Spec 4.8), Zähler „01 / 03“ und
  Fortschrittslinie oben rechts.
- Hover: Bild zoomt 1.03 im Rahmen, Pfeil-Link schiebt 4 px, 0.4 s.

### 4.9 Kontakt

- Die große Abschlusszeile setzt sich Wort für Wort zusammen (Masken, einmalig).
- Die Kugel geht dahinter unten am Rand „auf“ (siehe Zustandstabelle).
- E-Mail: beim Hover läuft eine Unterstreichung von links ein; Klick auf „Kopieren“ zeigt
  0.4 s lang „Kopiert“.

### 4.10 Footer

- Der große Namensschriftzug schiebt sich von unten aus einer Maske, wenn der Footer zu 40 %
  sichtbar ist (scrub, endet bei 100 %).

## 5. Details, die Tiefe geben (sparsam)

- **Feines Raster-Rauschen** (Film-Korn, 3 % Deckkraft, statisch) über dem Hintergrund, damit
  das Dunkel nicht flach wirkt.
- **Eckmarken** (kleine 1-px-Winkel) nur im Startbereich und im fixierten Abschnitt
  „So arbeite ich“, wie ein Sucher. Nirgends sonst.
- **Scroll-Fortschritt** der ganzen Seite: 1-px-Akzentlinie am oberen Rand.
- **Farbwelt:** nur Graphit mit Lila `#A787F6`. Mehr Farbe wurde getestet und verworfen.
- Nur die Kugel reagiert auf die Maus. Sonst keine Kursor-Effekte, kein eigener Mauszeiger,
  keine Kippkarten, keine Karussells.

## 6. Ohne Bewegung, Handy, Leistung

**`prefers-reduced-motion`**

- Kein Lenis, keine Fixierungen, kein scrub, kein Aufbau.
- Kugel: ein einziges stehendes Bild im Startbereich (kein Begleiten). Kein Ringpunkt-Lauf.
- Text sofort sichtbar. Erlaubt bleiben nur Farbwechsel bei Hover/Fokus.
- „So arbeite ich“ als normale senkrechte Liste mit allen 5 Stationen sichtbar.
- Neue Rolle: Code, Tests und Status komplett sichtbar, kein Tippen, kein Cursor.
- Kugel: keine Bögen, kein Lichtband, kein Ziehen.

**Ohne JavaScript**

- Ausgangszustand im HTML ist „alles sichtbar“. Versteckte Startzustände setzt erst das
  Skript (Klasse `js-motion` am `<html>`), daher nie unsichtbarer Inhalt.
- Kugel: SVG aus Entwurf D.

**Handy (< 768 px)**

- Natives Scrollen (kein Lenis).
- Kugel bleibt als Begleiter, aber kleiner, mit weniger Punkten, ohne Maus-Effekte und mit
  Deckkraft 40 % hinter Text. Höchstens 2 Bögen gleichzeitig.
- „So arbeite ich“: keine Fixierung, Stationen als senkrechte Abfolge; die Fortschrittslinie
  läuft senkrecht mit (scrub).
- Projekte immer untereinander, auch ab 3 Projekten.

**Leistungsbudget**

- 60 fps auf einem Mittelklasse-Laptop, keine Frames über 16 ms durch Scrollen.
- Ein einziger WebGL-Kontext, Pixelverhältnis höchstens 2 (Handy 1.5), Rendern pausiert, wenn
  der Tab verborgen ist.
- Nur `transform` und `opacity` animieren, nie Layout-Werte.
- three.js, GSAP und Lenis werden nach dem ersten Bild geladen; erster Inhalt ohne sie.
- Fällt die Bildrate 2 s lang unter 40 fps, wird die Punktzahl halbiert.
- Lighthouse-Ziel ≥ 95 bleibt.

## 7. Prüfung

- **Unit:** Zustandstabelle und Interpolation der Kugel (reine Funktionen, mutationsgetestet),
  Laufband-Tempo aus Scrollgeschwindigkeit, Bogen-Auswahl (nur Vorderseite), Trägheit beim
  Ziehen, `js-motion`-Logik.
- **E2E (Playwright):** Bildschirmfotos an festen Scrollpunkten (Start, Mitte „So arbeite ich“,
  Ende „Neue Rolle“, Kontakt) auf 1440 und 390 px; mit `reducedMotion: "reduce"` ist jeder Abschnittstext sichtbar;
  mit deaktiviertem JavaScript ist jeder Abschnittstext sichtbar; keine Konsolenfehler.
- **Leistung:** Playwright-Trace beim Durchscrollen, Prüfung auf lange Frames.

## 8. Folgen für Plan und Issues (nach Freigabe)

- **Neues Issue „Bewegungs-Grundlage“** (vor #4): Lenis + GSAP-Anbindung, `tokens.ts`,
  `js-motion`, Begleiter-Kugel mit Zustandstabelle (fixierter Canvas), Scroll-Fortschritt.
- **#4 Startbereich** (PR #11 wird umgebaut statt gemergt): Seitenaufbau 4.2, Navigation 4.1
  (mit Menüpunkt „Rolle“).
- **#5 Abschnitte & Bewegung:** Laufband, Über mich, Werdegang, Neue Rolle, Projekte, Kontakt,
  Footer nach 4.3–4.5 und 4.7–4.10, in der neuen Reihenfolge; Motion entfällt.
- **#6 Arbeitsweise:** nach 4.6, mit Ringpunkt als Anfrage.
- **#7 Feinschliff:** Prüfungen aus Abschnitt 7 und Leistungsbudget.
