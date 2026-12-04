/**
 * Inline-Skript im <head>: setzt `js-motion` an <html>, bevor etwas gezeichnet wird,
 * sofern das System keine reduzierte Bewegung verlangt. Versteckte Startzustände
 * hängen in CSS und Skripten an dieser Klasse – ohne JavaScript bleibt alles sichtbar.
 */
export const MOTION_FLAG_SCRIPT =
  "(function(){try{if(!window.matchMedia('(prefers-reduced-motion: reduce)').matches)document.documentElement.classList.add('js-motion')}catch(e){}})();";

export function MotionFlag() {
  return <script dangerouslySetInnerHTML={{ __html: MOTION_FLAG_SCRIPT }} />;
}
