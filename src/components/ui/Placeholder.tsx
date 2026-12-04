/** Sichtbar markierter Platzhalter für Inhalte, die noch fehlen. */
export function Placeholder({ label, className = "" }: { label: string; className?: string }) {
  return (
    <div
      data-placeholder
      className={`rounded-lg border border-dashed border-accent/70 bg-accent/5 px-4 py-3 font-mono text-xs text-accent ${className}`}
    >
      {label}
    </div>
  );
}

const PLACEHOLDER_PREFIX = /^\[(PLATZHALTER|PLACEHOLDER):/;

/** true, wenn ein Inhaltstext noch ein Platzhalter ist. */
export const isPlaceholder = (text: string) => PLACEHOLDER_PREFIX.test(text);
