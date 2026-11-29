import type { ReactNode } from 'react';
import { Boton } from '../atomos/Boton';
import { Texto } from '../atomos/Texto';

/**
 * Nothing here yet, and what to do about it.
 *
 * Replaces `ui-kit`'s `EmptyState`, which drew a dashed grey border
 * around the emptiness. A dashed box says «something failed to
 * load»; the design system has a surface for context that supports
 * nothing above it, and this is it.
 *
 * **Empty is not a failure.** The app shipped nine screens that
 * painted a zero where the honest answer was «we do not know yet»,
 * and a loading flag that is `false` after an error reads exactly
 * like a loading flag that is `false` after an empty result. So this
 * component says what is true — there is nothing — and never a
 * number.
 *
 * The action is optional. Some emptiness has nothing to offer: a
 * review queue with no mistakes in it is good news, not a to-do.
 */

export function Vacio({
  titulo,
  children,
  accion,
}: {
  /** What is not here. «Todavía no tienes errores anotados». */
  titulo: string;
  /** Why that is, in one line. Optional. */
  children?: ReactNode;
  accion?: { texto: string; a: string };
}) {
  return (
    <div className="flex flex-col items-center rounded-tarjeta bg-capa-alta px-6 py-10 text-center md:py-12">
      <Texto estilo="titulo" como="h3">
        {titulo}
      </Texto>
      {children ? (
        <Texto estilo="apoyo" className="mx-auto mt-2 max-w-sm">
          {children}
        </Texto>
      ) : null}
      {accion ? (
        <div className="mt-5">
          <Boton a={accion.a} ancho={false}>
            {accion.texto}
          </Boton>
        </div>
      ) : null}
    </div>
  );
}
