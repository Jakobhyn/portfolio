/**
 * Statische Kugel aus Entwurf D: Längen- und Breitenkreise plus geneigter
 * Orbit-Ring. Wird ohne JavaScript, ohne WebGL und bis zum Laden der 3D-Kugel gezeigt.
 * Gleicher Bildausschnitt wie OrbCanvas (Kugelradius = 380/1150 der Breite).
 */
export function OrbFallback({ className = "" }: { className?: string }) {
  return (
    <svg
      data-testid="orb-fallback"
      viewBox="0 0 1150 1150"
      className={className}
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
    >
      <g stroke="#3a3b36" strokeWidth="1">
        <circle cx="575" cy="575" r="380" />
        <ellipse cx="575" cy="575" rx="380" ry="120" />
        <ellipse cx="575" cy="575" rx="380" ry="240" />
        <ellipse cx="575" cy="575" rx="120" ry="380" />
        <ellipse cx="575" cy="575" rx="240" ry="380" />
        <ellipse cx="575" cy="575" rx="330" ry="380" />
      </g>
      <g transform="rotate(-18 575 575)">
        <ellipse cx="575" cy="575" rx="520" ry="150" stroke="#a787f6" strokeWidth="1.2" />
        <circle cx="1061" cy="465" r="5" fill="#ecece8" />
      </g>
    </svg>
  );
}
