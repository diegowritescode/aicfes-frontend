import type { ElementType, ReactNode } from 'react';

/**
 * The surface everything sits on.
 *
 * In the validated design a card separates from the background by
 * being whiter than it, not by a border. That is the entire elevation
 * system: `fondo` is tinted, `capa` is pure white, and the shadow only
 * confirms what the brightness already said.
 *
 * Four variants, and they are not interchangeable:
 *
 * - `alzada` is the default. White, with a shadow. Anything the
 *   learner acts on.
 * - `plana` is `capa-alta` with no shadow. For context that supports
 *   the card above it. Two stacked raised cards make neither of them
 *   the subject.
 * - `acento` is the tinted panel, no shadow. Once per screen at most.
 * - `borde` is white with a hairline and no shadow, for a figure or a
 *   diagram, where a shadow would read as part of the drawing.
 *
 * The shadow is a class here. The app has to pass it inline because
 * `shadow-*` compiles to a web box-shadow that does nothing on
 * Android; on the web that same class is exactly right.
 */

type Variante = 'alzada' | 'plana' | 'acento' | 'borde';

const FONDO: Record<Variante, string> = {
  /* Two stacked shadows, the artifact's: a tight edge and a wide soft
     pool. Tinted with the accent's hue rather than black — a neutral
     grey shadow on a tinted background reads as dirt. */
  alzada: 'bg-capa shadow-[0_1px_2px_rgba(26,26,36,.05),0_6px_16px_-10px_rgba(26,26,36,.22)]',
  plana: 'bg-capa-alta',
  acento: 'bg-acento-suave',
  borde: 'bg-capa border border-linea',
};

export function Tarjeta({
  children,
  variante = 'alzada',
  como: Elemento = 'div',
  className = '',
  ...resto
}: {
  children: ReactNode;
  variante?: Variante;
  /** `section` or `article` where the card is a landmark. */
  como?: ElementType;
  className?: string;
} & Omit<React.HTMLAttributes<HTMLElement>, 'children' | 'className'>) {
  return (
    <Elemento className={`rounded-tarjeta p-4 md:p-5 ${FONDO[variante]} ${className}`} {...resto}>
      {children}
    </Elemento>
  );
}
