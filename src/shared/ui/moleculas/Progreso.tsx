import { Texto } from '../atomos/Texto';

/**
 * How many questions in, and how they went.
 *
 * One continuous bar with the count beside it, not separate squares:
 * the toll's surcharge adds questions as you fail, and a bar can grow
 * where a fixed row of squares cannot.
 *
 * The amber tail is that surcharge. Watching the bar get longer is
 * what communicates the cost of a wrong answer without one word of
 * telling off.
 */

export function Progreso({
  hechas,
  total,
  recargo = 0,
  etiqueta,
  dicho,
}: {
  hechas: number;
  total: number;
  /** Extra questions added by failing. Drawn amber at the tail. */
  recargo?: number;
  /** Overrides the visible «3 de 10». */
  etiqueta?: string;
  /**
   * What a screen reader announces instead of «Progreso».
   *
   * Separate from `etiqueta`, which is what the eye reads. «3 de
   * 5» beside the bar is enough when the subject is in the header
   * above it; a screen reader lands on the bar with no header in
   * earshot, so «Pregunta 3 de 5, Matemáticas» is the useful
   * version — and it is too long to print beside a bar.
   *
   * The app calls this prop `dicho` and passes exactly these
   * sentences; keeping the name means a screen ports without
   * rewording its accessibility.
   */
  dicho?: string;
}) {
  const base = Math.max(total, 1);
  const hechoPorc = Math.min(100, (hechas / base) * 100);
  const recargoPorc = Math.min(100 - hechoPorc, (recargo / base) * 100);

  return (
    <div className="flex items-center gap-3">
      <div
        className="h-2 flex-1 overflow-hidden rounded-pildora bg-capa-alta"
        role="progressbar"
        aria-valuenow={hechas}
        aria-valuemin={0}
        aria-valuemax={total}
        aria-label={dicho ?? 'Progreso'}
      >
        <div className="flex h-full">
          <div
            className="h-full bg-acento transition-[width] duration-300"
            style={{ width: `${hechoPorc}%` }}
          />
          {recargoPorc > 0 ? (
            <div
              className="h-full bg-fallo transition-[width] duration-300"
              style={{ width: `${recargoPorc}%` }}
            />
          ) : null}
        </div>
      </div>
      <Texto estilo="apoyo" como="span" className="shrink-0 tabular-nums">
        {etiqueta ?? `${hechas} de ${total}`}
      </Texto>
    </div>
  );
}
