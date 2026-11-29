import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { Texto } from '../atomos/Texto';

/**
 * A row that opens somewhere else.
 *
 * The pattern the app's «Yo» screen is rebuilt on. Before it, that
 * screen rendered every section inline — the streak, the level, the
 * XP breakdown, the missions, the achievements, two settings cards
 * and a sign-out — and the result was a wall nobody could find
 * anything in.
 *
 * A real `Link`, so it opens in a new tab and shows its destination
 * in the status bar. A `div` with an `onClick` can do neither, and on
 * the web that is the difference between a row and a trap.
 */

export function FilaEnlace({
  a,
  titulo,
  children,
  derecha,
}: {
  a: string;
  titulo: string;
  /** One line of support under the title. Optional. */
  children?: ReactNode;
  /** A count, a chip, a value. Never a second action. */
  derecha?: ReactNode;
}) {
  return (
    <Link
      to={a}
      className="flex min-h-control items-center justify-between gap-3 rounded-medio px-3 py-3 outline-none transition-colors hover:bg-capa-alta focus-visible:ring-2 focus-visible:ring-foco focus-visible:ring-offset-2 focus-visible:ring-offset-capa"
    >
      <span className="min-w-0">
        <Texto estilo="opcion" como="span" className="block truncate">
          {titulo}
        </Texto>
        {children ? (
          <Texto estilo="apoyo" como="span" className="mt-0.5 block truncate">
            {children}
          </Texto>
        ) : null}
      </span>
      <span className="flex shrink-0 items-center gap-2">
        {derecha}
        <span aria-hidden="true" className="text-texto-apagado">
          ›
        </span>
      </span>
    </Link>
  );
}
