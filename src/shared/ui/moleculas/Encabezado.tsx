import type { ReactNode } from 'react';
import { Chip } from '../atomos/Chip';
import { Texto } from '../atomos/Texto';

/**
 * The line at the top of a question screen.
 *
 * Subject on the left as a small grey label, count on the right as a
 * chip. It repeats on every answering screen — the toll, the drill,
 * the duel, the mock exam — and having it in one place is what keeps
 * the four from drifting apart by two pixels each time one is
 * touched.
 */

export function Encabezado({
  materia,
  cuenta,
  children,
}: {
  materia: string;
  /** «3 de 10». Absent where there is no sequence. */
  cuenta?: string;
  /** A quiet control on the right: leaving, a timer. */
  children?: ReactNode;
}) {
  return (
    <header className="flex min-h-control items-center justify-between gap-3">
      <Texto estilo="rotulo" como="p" className="truncate">
        {materia}
      </Texto>
      <div className="flex shrink-0 items-center gap-2">
        {cuenta ? <Chip>{cuenta}</Chip> : null}
        {children}
      </div>
    </header>
  );
}
