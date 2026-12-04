import { useEffect, useRef, useState } from 'react';
import { Loader2 } from 'lucide-react';
import { Boton, Chip, Explicacion, Opcion, Texto, type EstadoOpcion } from '@/shared/ui';
import { NOMBRE_AREA, type Area, type Letra } from '@/shared/model/icfes';
import { getCalentamiento, type PreguntaCalentamiento } from '@/services/api';

/**
 * The screen a learner sees while something is being prepared.
 *
 * A spinner over a minute-long wait is dead time, and the idea here is
 * to fill it with something the learner is in the app to do anyway:
 * answer a quick question. The questions come from the bank (instant, no
 * generation, no quota) and are explicitly a WARM-UP — they never reach
 * a study session and nothing is scored. A wrong answer here costs the
 * learner nothing, which is the point: it is practice, not a test.
 *
 * The wait is the real work; the warm-up is decoration over it. So this
 * degrades cleanly — an empty bank, a failed fetch, a learner who
 * ignores it all leave a working progress bar. When the real work
 * finishes the parent unmounts this regardless of where the warm-up is.
 *
 * It borrows the study UI (`Opcion`, `Explicacion`) on purpose: a
 * warm-up question should look and behave exactly like the real thing,
 * so the warm-up warms up the interface too.
 */

function formatElapsed(totalSeconds: number): string {
  const m = Math.floor(totalSeconds / 60);
  const s = totalSeconds % 60;
  return `${m}:${String(s).padStart(2, '0')}`;
}

export interface CalentamientoLoaderProps {
  /** Headline, e.g. "Preparando su práctica". */
  titulo: string;
  /** One line under it, e.g. "Estamos armando sus preguntas". */
  subtitulo: string;
  /** 0–100. The parent owns the bar; this only draws it. */
  progress: number;
  /** Seconds since the wait started. */
  elapsedSeconds: number;
  /** Server-reported label for the bar, or null before it reports. */
  statusText?: string | null;
  /** Whether `progress` is real or an estimate, to label it honestly. */
  progresoReal?: boolean;
  /** Shown as the cancel action; omit to hide it. */
  onCancel?: () => void;
  cancelLabel?: string;
}

export function CalentamientoLoader({
  titulo,
  subtitulo,
  progress,
  elapsedSeconds,
  statusText,
  progresoReal = false,
  onCancel,
  cancelLabel = 'Cancelar',
}: CalentamientoLoaderProps) {
  const [preguntas, setPreguntas] = useState<PreguntaCalentamiento[]>([]);
  const [indice, setIndice] = useState(0);
  const [elegida, setElegida] = useState<Letra | null>(null);
  const montado = useRef(true);

  useEffect(() => {
    montado.current = true;
    // One fetch, up front. The pool is small and cheap, and refetching
    // mid-wait would just add network noise to a screen whose whole job
    // is to feel light.
    getCalentamiento(3).then((items) => {
      if (montado.current) setPreguntas(items);
    });
    return () => {
      montado.current = false;
    };
  }, []);

  const actual = preguntas[indice];
  const acerto =
    elegida !== null && actual != null && elegida === actual.respuesta_correcta;

  function responder(letra: Letra) {
    if (elegida !== null) return; // already answered this one
    setElegida(letra);
  }

  function siguiente() {
    setElegida(null);
    // Wrap around: the wait may outlast the pool, and three questions
    // seen twice beats the spinner returning.
    setIndice((i) => (preguntas.length ? (i + 1) % preguntas.length : 0));
  }

  const letras = actual
    ? (Object.keys(actual.opciones).sort() as Letra[])
    : [];

  return (
    <section
      aria-live="polite"
      className="rounded-tarjeta border border-acento-suave bg-capa-alta p-6 sm:p-8"
    >
      <div className="text-center">
        <Loader2 aria-hidden className="mx-auto h-7 w-7 animate-spin text-acento-texto" />
        <h2 className="mt-4 text-[17px] font-bold text-texto">{titulo}</h2>
        <p className="mx-auto mt-2 max-w-sm text-[14px] leading-relaxed text-texto-apagado">
          {subtitulo} No cierre esta pestaña.
        </p>

        <div className="mx-auto mt-6 max-w-sm">
          <div className="mb-2 flex items-baseline justify-between text-[12.5px] font-semibold text-texto-apagado">
            <span>
              {statusText ?? 'Preparando'}
              {!progresoReal ? ' (estimado)' : ''}
            </span>
            <span className="font-mono tabular-nums">{formatElapsed(elapsedSeconds)}</span>
          </div>
          <div
            role="progressbar"
            aria-valuenow={progress}
            aria-valuemin={0}
            aria-valuemax={100}
            aria-label="Avance de la preparación"
            className="h-2 overflow-hidden rounded-pildora bg-capa"
          >
            <div
              className="h-full rounded-pildora bg-acento transition-all duration-500"
              style={{ width: `${progress}%` }}
            />
          </div>
        </div>
      </div>

      {actual ? (
        <div className="mx-auto mt-7 max-w-md border-t border-linea pt-6">
          <div className="mb-3 flex items-center justify-center gap-2">
            <span aria-hidden>🔥</span>
            <Chip tono="acento">Mientras tanto, calentemos</Chip>
          </div>
          <div className="mb-3 text-center">
            <Texto estilo="apoyo" como="span">
              {NOMBRE_AREA[actual.area as Area] ?? actual.area} · no cuenta, es solo para calentar
            </Texto>
          </div>

          {actual.contexto ? (
            <p className="mb-3 rounded-medio bg-capa p-3 text-[13px] leading-relaxed text-texto-apagado">
              {actual.contexto}
            </p>
          ) : null}

          <p className="mb-4 text-[15px] font-semibold leading-relaxed text-texto">
            {actual.pregunta}
          </p>

          <div role="radiogroup" aria-label="Opciones de la pregunta de calentamiento" className="space-y-2.5">
            {letras.map((letra) => {
              const estado: EstadoOpcion =
                elegida === null
                  ? 'pendiente'
                  : letra === actual.respuesta_correcta
                    ? 'correcta'
                    : letra === elegida
                      ? 'fallada'
                      : 'apagada';
              return (
                <Opcion
                  key={letra}
                  letra={letra}
                  estado={estado}
                  alTocar={elegida === null ? () => responder(letra) : undefined}
                >
                  {actual.opciones[letra]}
                </Opcion>
              );
            })}
          </div>

          {elegida !== null ? (
            <div className="mt-4 space-y-3">
              <Explicacion acerto={acerto}>
                {actual.explicaciones?.[actual.respuesta_correcta] ??
                  'Revisa la opción marcada en verde.'}
              </Explicacion>
              <Boton variante="contorno" ancho={false} tamano="compacto" alTocar={siguiente}>
                Otra pregunta
              </Boton>
            </div>
          ) : null}
        </div>
      ) : null}

      {onCancel ? (
        <div className="mt-7 text-center">
          <Boton variante="plano" ancho={false} tamano="compacto" alTocar={onCancel}>
            {cancelLabel}
          </Boton>
        </div>
      ) : null}
    </section>
  );
}
