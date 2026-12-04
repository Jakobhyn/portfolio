# Portfolio – Jakob Höynck

Persönliche One-Page-Portfolio-Seite (DE/EN). Next.js mit statischem Export,
TypeScript, Tailwind CSS v4, Motion, GSAP, Lenis und three.js.

- Design: [`docs/superpowers/specs/2026-12-03-portfolio-design.md`](docs/superpowers/specs/2026-12-03-portfolio-design.md)
- Umsetzungsplan: [`docs/superpowers/plans/2026-12-03-portfolio-prototype.md`](docs/superpowers/plans/2026-12-03-portfolio-prototype.md)

## Entwicklung

Voraussetzung: Node 22.

```bash
npm install
npm run dev            # http://localhost:3000
npm run lint
npm test               # Vitest (tests/unit)
npm run build          # statischer Export nach out/
npm run test:e2e       # Playwright gegen out/ (vorher bauen)
npm run test:mutation  # Stryker (src/content, Workflow)
```

## Regeln für `main`

Änderungen nur per Branch + Pull Request. Vor dem Merge müssen `ci`,
`dependency-audit`, `codeql` und `mutation-testing` grün sein, alle
Diskussionen gelöst und der Branch aktuell mit `main`. Gemergte Branches
werden automatisch gelöscht.
