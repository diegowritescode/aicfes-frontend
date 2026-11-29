import { AnswerKey } from '@/types/icfes';
import { Texto } from '@/shared/ui';

/**
 * One answer option, as a real radio in a real radiogroup.
 *
 * Keeps the keyboard behaviour this component already had and that
 * `shared/ui`'s `Opcion` does not: a screen reader announces «option
 * B, 2 of 4» instead of four unrelated buttons, and arrow keys move
 * inside the group. Only the checked option is in the tab order, so
 * Tab moves past the whole group.
 *
 * The styling is the design system's. States, colours and the 60px
 * floor come from the tokens, not from the template's slate-and-blue
 * — `rose-400` and `slate-50` were two of the loose colours that kept
 * this page looking like a different product from the app.
 *
 * **The click is the answer.** One attempt, the verdict at once. The
 * page used to select on click and reveal on a «Responder» button,
 * which is the pattern the app removed: the screen that launches a
 * drill promises «Sabes al instante si acertaste», and a confirm step
 * makes that false.
 */

export type EstadoOpcion = 'pendiente' | 'correcta' | 'elegida-mal' | 'descartada';

/* The design system's four states, reached from this component's
   names. Kept as a map rather than renamed through the page, because
   `estadoDe` in `Test.tsx` and the simulacro both speak this
   vocabulary and one rename is cheaper than two. */
const MARCO: Record<EstadoOpcion, string> = {
  pendiente: 'bg-capa border-transparent',
  correcta: 'bg-ganado-suave border-ganado',
  /* No tinted fill: the correct answer should win the eye, and two
     filled rows made the mistake louder than the right answer. */
  'elegida-mal': 'bg-capa border-fallo',
  descartada: 'bg-capa border-transparent opacity-[0.42]',
};

const ELEGIDA = 'bg-acento-suave border-acento';

const INSIGNIA: Record<EstadoOpcion, string> = {
  pendiente: 'bg-capa-alta text-texto-apagado',
  correcta: 'bg-ganado text-sobre-ganado',
  /* Outline, not a fill. With both filled, amber outweighed green on
     screen and the eye went to the mistake first. */
  'elegida-mal': 'bg-transparent border-2 border-fallo text-fallo',
  descartada: 'bg-capa-alta text-texto-apagado',
};

const SOMBRA = 'shadow-[0_1px_2px_rgba(26,26,36,.05),0_6px_16px_-10px_rgba(26,26,36,.22)]';

const DICHO: Record<EstadoOpcion, string> = {
  pendiente: '',
  correcta: 'respuesta correcta',
  'elegida-mal': 'tu respuesta, incorrecta',
  descartada: 'descartada',
};

export function OpcionRespuesta({
  letra,
  texto,
  elegida,
  estado,
  bloqueada,
  esFoco,
  onElegir,
  refBoton,
}: {
  letra: AnswerKey;
  texto: string;
  elegida: boolean;
  estado: EstadoOpcion;
  bloqueada: boolean;
  /** True for the option that currently holds the group's tab stop. */
  esFoco: boolean;
  onElegir: () => void;
  refBoton?: (nodo: HTMLButtonElement | null) => void;
}) {
  const marco = estado === 'pendiente' && elegida ? ELEGIDA : MARCO[estado];
  const insignia = estado === 'pendiente' && elegida
    ? 'bg-acento text-sobre-acento'
    : INSIGNIA[estado];
  const dicho = DICHO[estado];

  return (
    <button
      type="button"
      role="radio"
      aria-checked={elegida}
      aria-disabled={bloqueada}
      tabIndex={esFoco ? 0 : -1}
      ref={refBoton}
      onClick={bloqueada ? undefined : onElegir}
      className={[
        'flex w-full min-h-opcion items-center gap-[13px] rounded-medio border-[1.5px] px-[15px] py-3 text-left',
        'outline-none transition-colors duration-150',
        'focus-visible:ring-2 focus-visible:ring-foco focus-visible:ring-offset-2 focus-visible:ring-offset-fondo',
        marco,
        estado === 'descartada' ? '' : SOMBRA,
        bloqueada ? 'cursor-default' : 'cursor-pointer hover:border-acento hover:bg-acento-suave',
      ].join(' ')}
    >
      <span
        aria-hidden="true"
        className={`grid h-[29px] w-[29px] shrink-0 place-items-center rounded-[9px] font-marca text-[13px] font-bold ${insignia}`}
      >
        {letra}
      </span>
      <span className="flex-1">
        {/* The letter is hidden on the badge and restored here, so a
            screen reader reads «B. <texto>» once rather than a lone
            letter followed by the text. */}
        <span className="sr-only">{letra}. </span>
        <Texto estilo="opcion" como="span">
          {texto}
        </Texto>
        {dicho ? <span className="sr-only"> ({dicho})</span> : null}
      </span>
    </button>
  );
}
