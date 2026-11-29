import { useEffect, useRef } from 'react';
import { motion } from 'motion/react';
import { IcfesItem, AnswerKey } from '@/types/icfes';
import { Boton, Explicacion, Texto } from '@/shared/ui';

/**
 * The explanation, shown in place rather than in a modal.
 *
 * Of everything measured for this product, informative feedback is
 * the only thing with a clear positive effect: d = +0,33. The old
 * flow put a dialog over the screen after every answer, with
 * `onOpenChange` as a no-op — so Escape did nothing, the only way
 * out was the one button inside, and the learner could no longer see
 * the options the explanation was talking about. Across fifty
 * questions that is fifty forced interruptions.
 *
 * **Amber, not red.** The panel used to be `rose-50` with a red X.
 * Red is `alerta` in the design system and it is reserved for what
 * can actually be lost — an unreviewed report, a dropped session.
 * A learner's mistake is `fallo`, and it is amber, because failing
 * here is the data that feeds the weakness profile rather than an
 * offence.
 *
 * It never says «¡Muy bien!». It says what step was missed.
 */

export function PanelExplicacion({
  item,
  elegida,
  acerto,
  esUltima,
  onSiguiente,
  onRepasar,
}: {
  item: IcfesItem;
  elegida: AnswerKey;
  acerto: boolean;
  esUltima: boolean;
  onSiguiente: () => void;
  /** Open the tutor. Only offered after a wrong answer. */
  onRepasar?: () => void;
}) {
  const contenedorRef = useRef<HTMLDivElement | null>(null);

  /* Move focus to the one control that matters now, so Enter and Tab
     both land somewhere useful. Focus goes to a button the learner
     asked for, not into a trap they cannot leave. */
  useEffect(() => {
    contenedorRef.current?.querySelector('button')?.focus();
  }, []);

  const explicacion = item.explicaciones?.[elegida] ?? item.justificacion;

  return (
    <motion.section
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
      aria-label="Resultado de tu respuesta"
      className="rounded-tarjeta bg-capa p-4 shadow-[0_1px_2px_rgba(26,26,36,.05),0_6px_16px_-10px_rgba(26,26,36,.22)] md:p-5"
    >
      {/* `role="status"` so a screen reader hears the verdict without
          the focus being taken away from where it is. */}
      <div role="status">
        <Explicacion acerto={acerto} titulo={acerto ? 'Esa es' : 'No es esa'}>
          {explicacion}
        </Explicacion>
        {!acerto ? (
          <Texto estilo="apoyo" className="mt-2">
            La correcta es la <strong className="font-semibold">{item.respuesta_correcta}</strong>,
            marcada arriba en verde.
          </Texto>
        ) : null}
      </div>

      {/* Full width stacked on a phone, side by side from `sm`, with
          «Siguiente» first in the DOM so it is the one that takes
          focus and the one Enter triggers. `row-reverse` puts it on
          the right where the eye expects the way forward. */}
      <div ref={contenedorRef} className="mt-4 flex flex-col gap-2 sm:flex-row-reverse">
        <div className="sm:flex-1">
          <Boton alTocar={onSiguiente}>
            {esUltima ? 'Ver mis resultados' : 'Siguiente pregunta'}
          </Boton>
        </div>
        {/* Only on a wrong answer: the explanation above says what the
            right answer is, and this is for the learner who still
            does not see why. */}
        {!acerto && onRepasar ? (
          <Boton variante="contorno" alTocar={onRepasar} ancho={false}>
            No entiendo por qué
          </Boton>
        ) : null}
      </div>
    </motion.section>
  );
}
