import type { ReactNode } from 'react';
import { Insignia, type EstadoInsignia } from '../atomos/Insignia';
import { Texto } from '../atomos/Texto';

/**
 * One answer option.
 *
 * Four states, and colour is never the only carrier: a learner who
 * cannot tell amber from green, or who is using a screen reader, gets
 * the same information from the accessible name.
 *
 * At rest it is just another white card. Colour enters only when the
 * state asks for it — the validated design keeps the screen quiet
 * until something has happened.
 *
 * **The click is the answer.** One attempt, the verdict at once. The
 * app settled this: letting a learner keep trying until the border
 * turns green teaches the border, not the question. A second
 * «Responder» step existed on one screen and nothing justified it.
 *
 * The whole row is the target, 60px tall. This project's rows were
 * comfortable with a mouse; the same page on a phone browser is what
 * the floor is for.
 */

export type EstadoOpcion = EstadoInsignia;

const MARCO: Record<EstadoOpcion, string> = {
  pendiente: 'bg-capa border-transparent',
  elegida: 'bg-acento-suave border-acento',
  correcta: 'bg-ganado-suave border-ganado',
  /* No tinted fill: the correct answer should win the eye, and two
     filled rows made the mistake louder than the right answer. */
  fallada: 'bg-capa border-fallo',
  apagada: 'bg-capa border-transparent opacity-[0.42]',
};

const DICHO: Record<EstadoOpcion, string> = {
  pendiente: '',
  elegida: 'seleccionada',
  correcta: 'correcta',
  fallada: 'tu respuesta, incorrecta',
  apagada: 'descartada',
};

const SOMBRA = 'shadow-[0_1px_2px_rgba(26,26,36,.05),0_6px_16px_-10px_rgba(26,26,36,.22)]';

export function Opcion({
  letra,
  children,
  estado = 'pendiente',
  alTocar,
}: {
  letra: string;
  children: ReactNode;
  estado?: EstadoOpcion;
  /** Absent means the row is not answerable — a review, a result. */
  alTocar?: () => void;
}) {
  const respondida = estado !== 'pendiente' && estado !== 'elegida';
  const dicho = DICHO[estado];
  const inactivo = !alTocar || respondida;

  return (
    <button
      type="button"
      onClick={alTocar}
      disabled={inactivo}
      /* `radio`, not `button`: these are four choices where one wins,
         and that is what a screen reader has to hear. */
      role="radio"
      aria-checked={estado === 'elegida' || estado === 'correcta'}
      aria-label={`${letra}. ${children}${dicho ? `. ${dicho}` : ''}`}
      className={[
        'flex w-full min-h-opcion items-center gap-[13px] rounded-medio border-[1.5px] px-[15px] py-3 text-left',
        'outline-none focus-visible:ring-2 focus-visible:ring-foco focus-visible:ring-offset-2 focus-visible:ring-offset-fondo',
        'transition-colors duration-150',
        MARCO[estado],
        estado === 'apagada' ? '' : SOMBRA,
        /* Hover only where a click would do something. A row that
           lifts under the cursor after the answer is in promises an
           interaction that is over. */
        inactivo ? 'cursor-default' : 'cursor-pointer hover:border-acento hover:bg-acento-suave',
      ].join(' ')}
    >
      <Insignia letra={letra} estado={estado} />
      <Texto estilo="opcion" como="span" className="flex-1">
        {children}
      </Texto>
    </button>
  );
}
