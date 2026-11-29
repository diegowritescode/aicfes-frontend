import type { ReactNode } from 'react';
import { Avatar, Tarjeta, Texto } from '@/shared/ui';

/**
 * Someone who is not a duel: a friend, a request, a search result.
 *
 * `plana`, because none of these is the reason the screen is open.
 *
 * Ported from the inner component of
 * `movil/src/features/duelos/components/PantallaDuelos.tsx`. Its own
 * file here because the web screen is split across several and three
 * of them need this row.
 */
export function FilaDePersona({
  nombre,
  descripcion,
  figura,
  color,
  alAbrir,
  children,
}: {
  nombre: string;
  /** The figure this person picked; null falls back to initials. */
  figura?: string | null;
  /** Their background colour, 0-7; null derives it from the alias. */
  color?: number | null;
  /**
   * Only search results pass this.
   *
   * A name alone cannot answer «is this the Sofía I know?», which is
   * the question somebody about to send a friend request is actually
   * asking — and getting it wrong means a request to a stranger.
   */
  descripcion?: string | null;
  /**
   * Opens this person's profile. Only search results pass it.
   *
   * Diego asked for this by name: «me gustaría poder ver el perfil de
   * un usuario aunque no sea mi amigo pues, buscar y verlo, y si me
   * gusta lo que veo pues le envío la soli, como en Facebook». A
   * search result that can only be challenged or befriended forces
   * both decisions on two lines of text.
   *
   * The name and the avatar are the target, not the whole row: the
   * row's right-hand side already holds «Agregar» and «Retar», and a
   * click surface underneath them would swallow clicks meant for
   * those. On the web that is not only a hit-testing problem — a
   * button nested inside a button is invalid HTML and browsers
   * recover from it differently.
   */
  alAbrir?: () => void;
  children: ReactNode;
}) {
  const identidad = (
    <>
      <Avatar nombre={nombre} figura={figura} color={color} />
      <div className="flex min-w-0 flex-1 flex-col gap-0.5 text-left">
        {/* 14px semibold, the app's name size. Not a `Texto` style,
            because the scale has no 14px semibold and inventing one
            here would put a fifteenth size in the system by the back
            door. */}
        <span className="truncate text-[14px] font-semibold text-texto">{nombre}</span>
        {descripcion ? (
          /* Two lines at most. A 120-character description is short,
             but a row that grows with its text makes a list of
             results impossible to scan. */
          <Texto estilo="apoyo" className="line-clamp-2">
            {descripcion}
          </Texto>
        ) : null}
      </div>
    </>
  );

  return (
    <Tarjeta variante="plana">
      <div className="flex items-center justify-between gap-3">
        {alAbrir ? (
          <button
            type="button"
            onClick={alAbrir}
            aria-label={`Ver el perfil de ${nombre}`}
            className="flex min-w-0 flex-1 items-center gap-3 rounded-chico text-left hover:opacity-70 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-foco focus-visible:ring-offset-2 focus-visible:ring-offset-capa"
          >
            {identidad}
          </button>
        ) : (
          <div className="flex min-w-0 flex-1 items-center gap-3">{identidad}</div>
        )}
        <div className="flex shrink-0 items-center gap-1">{children}</div>
      </div>
    </Tarjeta>
  );
}
