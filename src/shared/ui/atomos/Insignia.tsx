/**
 * The letter badge on an answer option: A, B, C, D.
 *
 * The correct answer gets a filled badge and a wrong one only an
 * outline. With both filled, amber outweighed green on screen and the
 * eye went to the mistake first — backwards from what the screen has
 * to say.
 *
 * Colour is never the only carrier here: the letter itself and the
 * option's accessible name say the same thing.
 */

type Estado = 'pendiente' | 'elegida' | 'correcta' | 'fallada' | 'apagada';

const MARCO: Record<Estado, string> = {
  pendiente: 'bg-capa-alta',
  elegida: 'bg-acento',
  correcta: 'bg-ganado',
  fallada: 'bg-transparent border-2 border-fallo',
  apagada: 'bg-capa-alta',
};

const TEXTO: Record<Estado, string> = {
  pendiente: 'text-texto-apagado',
  elegida: 'text-sobre-acento',
  correcta: 'text-sobre-ganado',
  fallada: 'text-fallo',
  apagada: 'text-texto-apagado',
};

export function Insignia({ letra, estado = 'pendiente' }: { letra: string; estado?: Estado }) {
  return (
    <span
      /* Hidden from assistive tech: the option that contains it
         already announces the letter in its accessible name, and a
         loose «A» read between the state and the text is noise. */
      aria-hidden="true"
      className={`grid h-[29px] w-[29px] shrink-0 place-items-center rounded-[9px] font-marca text-[13px] font-bold ${MARCO[estado]} ${TEXTO[estado]}`}
    >
      {letra}
    </span>
  );
}

export type EstadoInsignia = Estado;
