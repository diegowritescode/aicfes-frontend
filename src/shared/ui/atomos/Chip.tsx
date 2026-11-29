import type { ReactNode } from 'react';

/**
 * A short fact that is not touchable.
 *
 * Only the text colour changes by tone — the background stays the
 * same. Four coloured pills in a row was half the noise of the
 * palette the app threw away, and this project still has pages doing
 * exactly that.
 *
 * If it can be clicked it is not a Chip; it is a button.
 */

type Tono = 'neutro' | 'ganado' | 'fallo' | 'acento';

const TEXTO: Record<Tono, string> = {
  neutro: 'text-texto-apagado',
  /* Only for what the learner actually earned. */
  ganado: 'text-ganado',
  /* The count that went up by failing. Amber, never red. */
  fallo: 'text-fallo',
  acento: 'text-acento-texto',
};

export function Chip({ children, tono = 'neutro' }: { children: ReactNode; tono?: Tono }) {
  return (
    <span className="inline-flex items-center gap-1.5 rounded-pildora bg-capa-alta px-[11px] py-1.5">
      <span className={`text-[12px] font-semibold ${TEXTO[tono]}`}>{children}</span>
    </span>
  );
}
