import { useId, useState } from 'react';
import { Tarjeta } from './Tarjeta';
import { Texto } from '../atomos/Texto';

/**
 * Something went wrong, said once, where it happened.
 *
 * It announces itself to a screen reader: a learner who cannot see
 * the message would otherwise click the button again and wonder why
 * nothing happens.
 *
 * `detalle` is the technical cause, behind a click. The browser has a
 * console, which the phone does not — but a learner reporting a
 * problem is not going to open it, so the real error (a refused
 * handshake, a DNS miss, our own deadline firing) still needs
 * somewhere a person can read and copy it. It stays collapsed because
 * it is not written for a learner; it is written for whoever has to
 * fix it.
 *
 * Ported from `movil/src/shared/ui/Aviso.tsx`, where it sits beside
 * every failed request in the app. The web had nothing: the fourteen
 * migrated screens each wrote their own error line, which is how the
 * tone drifted — three of them used red for a failed fetch.
 */
export function Aviso({
  mensaje,
  tono = 'error',
  detalle,
}: {
  mensaje: string;
  tono?: 'error' | 'aviso';
  detalle?: string;
}) {
  const [abierto, setAbierto] = useState(false);
  const idDetalle = useId();

  return (
    /* A flat card, never a raised one. A raised card is something the
       learner acts on, and this is not: the thing to act on is the
       button that failed, which is still right beside it. Two raised
       surfaces stacked made neither of them the subject. */
    <Tarjeta
      variante="plana"
      /* `alert` plus a polite live region. `assertive` would cut off
         whatever the reader is in the middle of saying, and the
         learner has just pressed a button — they are waiting. */
      role="alert"
      aria-live="polite"
      className={`flex flex-col gap-2 ${tono === 'error' ? 'border-l-[3px] border-l-fallo' : ''}`}
    >
      {/* `fallo`, not `alerta`. Amber says a request did not go
          through, which is what happened; red is reserved for work
          that can actually be lost, and a retry loses nothing. The
          coloured edge carries the tone instead of a tinted fill: a
          full amber block read as mud and drowned the text it was
          supposed to carry, the same finding `Explicacion` records. */}
      <Texto estilo="cuerpo" className={tono === 'error' ? 'text-fallo' : 'text-texto'}>
        {mensaje}
      </Texto>

      {detalle ? (
        <>
          <button
            type="button"
            onClick={() => setAbierto((v) => !v)}
            aria-expanded={abierto}
            aria-controls={idDetalle}
            /* The focus ring is the system's, and
               `sistema-de-diseno.test.ts` fails the build without
               it: a control nobody can see focused is a control a
               keyboard user cannot find. */
            className="self-start rounded-chico text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-foco focus-visible:ring-offset-2 focus-visible:ring-offset-capa"
          >
            <Texto estilo="rotulo">{abierto ? 'Ocultar detalle' : 'Ver detalle'}</Texto>
          </button>

          {abierto ? (
            /* Muted, and `select-text` so it can be copied into a bug
               report. It is the quietest thing on the card because
               the learner is not its reader. `break-words` because a
               stack frame or a URL has no spaces and would otherwise
               push the card wider than the column. */
            <Texto estilo="apoyo" className="select-text break-words" id={idDetalle}>
              {detalle}
            </Texto>
          ) : null}
        </>
      ) : null}
    </Tarjeta>
  );
}
