import { useState } from 'react';
import { motion } from 'motion/react';
import { Chip, Explicacion, Opcion, Texto } from '@/shared/ui';
import { NOMBRE_AREA, type Area, type Letra } from '@/shared/model/icfes';
import type { ErrorDelDia } from '@/features/panel/api/esquemas';

/**
 * One question a day, from what this learner already got wrong.
 *
 * **It can be answered here.** The previous version showed the
 * question and then sent the learner to `/generacion-especializada`
 * to answer a DIFFERENT one, generated fresh — the question on
 * screen was never answerable. That happened because the endpoint
 * did not send `opciones` or `respuesta_correcta`; it does now, and
 * the schema documents why they are there: «practice with immediate
 * feedback, so the learner answers and finds out at once».
 *
 * A learner with thirty seconds spare will answer what is in front
 * of them. They will not navigate two screens to look for it.
 *
 * It renders nothing when there is no honest question to show. A new
 * learner has no mistakes yet, and a random question labelled «tu
 * error de hoy» is a lie they notice immediately.
 */

/** Answerable means the server sent enough to answer with. */
export function esRespondible(
  p: ErrorDelDia,
): p is NonNullable<ErrorDelDia> & { opciones: Record<string, string>; respuesta_correcta: Letra } {
  return Boolean(p && !p.resueltoHoy && p.opciones && p.respuesta_correcta);
}

export function TarjetaErrorDelDia({
  pregunta,
  alResponder,
}: {
  pregunta: ErrorDelDia;
  alResponder?: (elegida: Letra, acerto: boolean) => void;
}) {
  const [elegida, setElegida] = useState<Letra | null>(null);

  /* Nothing to say is said by saying nothing: an empty card takes up
     the same space as a useful one. */
  if (!pregunta) return null;

  if (pregunta.resueltoHoy) {
    return (
      <section className="rounded-medio border border-ganado bg-ganado-suave p-5">
        <Texto estilo="opcion" como="p">
          Ya hiciste tu pregunta de hoy
        </Texto>
        <Texto estilo="apoyo" className="mt-1">
          Mañana te traemos otra de las que te han costado.
        </Texto>
      </section>
    );
  }

  const respondible = esRespondible(pregunta);
  const acerto = elegida === pregunta.respuesta_correcta;
  const letras = respondible ? (Object.keys(pregunta.opciones).sort() as Letra[]) : [];

  const responder = (letra: Letra) => {
    if (elegida !== null || !alResponder) return;
    setElegida(letra);
    alResponder(letra, letra === pregunta.respuesta_correcta);
  };

  return (
    <motion.section
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
      className="rounded-tarjeta bg-capa p-4 shadow-[0_1px_2px_rgba(26,26,36,.05),0_6px_16px_-10px_rgba(26,26,36,.22)] md:p-5"
    >
      <div className="flex items-center justify-between gap-3">
        <Texto estilo="rotulo" como="h2">
          Tu pregunta de hoy
        </Texto>
        <Chip tono="fallo">{NOMBRE_AREA[pregunta.area as Area]}</Chip>
      </div>

      <Texto estilo="apoyo" className="mt-1.5">
        {pregunta.motivo}
      </Texto>

      {pregunta.contexto ? (
        <p className="mt-4 rounded-medio bg-capa-alta p-3 text-[13px] leading-relaxed text-texto-apagado">
          {pregunta.contexto}
        </p>
      ) : null}

      <Texto estilo="pregunta" como="p" className="mt-3">
        {pregunta.pregunta}
      </Texto>

      {respondible ? (
        <>
          <div
            role="radiogroup"
            aria-label="Opciones de la pregunta del día"
            className="mt-4 space-y-2.5"
          >
            {letras.map((letra) => (
              <Opcion
                key={letra}
                letra={letra}
                estado={
                  elegida === null
                    ? 'pendiente'
                    : letra === pregunta.respuesta_correcta
                      ? 'correcta'
                      : letra === elegida
                        ? 'fallada'
                        : 'apagada'
                }
                alTocar={elegida === null && alResponder ? () => responder(letra) : undefined}
              >
                {pregunta.opciones![letra]}
              </Opcion>
            ))}
          </div>

          {elegida !== null ? (
            <div className="mt-4">
              <Explicacion acerto={acerto}>
                {pregunta.explicaciones?.[elegida] ?? 'Revisa la opción marcada en verde.'}
              </Explicacion>
            </div>
          ) : null}
        </>
      ) : (
        /* An older backend that does not send the options yet. The
           card degrades to read-only rather than disappearing. */
        <Texto estilo="apoyo" className="mt-4">
          Entra a entrenar para volver a verla.
        </Texto>
      )}
    </motion.section>
  );
}
