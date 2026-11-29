import { useState } from 'react';
import { ChevronDown, Check, X } from 'lucide-react';
import { IcfesItem, AnswerKey } from '@/types/icfes';

/**
 * One reviewable question, collapsed until asked for.
 *
 * The old review listed four questions per page behind a thirteen-page
 * paginator, every one of them fully expanded whether the learner got
 * it right or not. Reviewing fifty questions meant thirteen clicks
 * through content that was mostly already understood.
 *
 * Here every question is on one page and closed, the wrong ones open
 * first, and the summary line alone often settles it.
 */

export function RepasoPregunta({
  item,
  numero,
  elegida,
  acerto,
  abiertoPorDefecto = false,
}: {
  item: IcfesItem;
  numero: number;
  elegida: AnswerKey;
  acerto: boolean;
  abiertoPorDefecto?: boolean;
}) {
  const [abierto, setAbierto] = useState(abiertoPorDefecto);
  const idPanel = `repaso-${numero}`;

  const explicacion = item.explicaciones?.[elegida] ?? item.justificacion;

  return (
    <div
      className={`overflow-hidden rounded-medio border ${
        acerto ? 'border-linea bg-capa' : 'border-fallo bg-fallo-suave'
      }`}
    >
      <button
        type="button"
        onClick={() => setAbierto((v) => !v)}
        aria-expanded={abierto}
        aria-controls={idPanel}
        className="flex w-full items-start gap-3 p-4 text-left transition-colors hover:bg-capa-alta
          focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-foco"
      >
        <span
          aria-hidden
          className={`mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-pildora text-[12px] font-bold ${
            acerto ? 'bg-ganado-suave text-ganado' : 'bg-fallo-suave text-fallo'
          }`}
        >
          {acerto ? <Check className="h-3.5 w-3.5" strokeWidth={3} /> : <X className="h-3.5 w-3.5" strokeWidth={3} />}
        </span>

        <span className="min-w-0 flex-1">
          <span className="flex flex-wrap items-baseline gap-x-2">
            <span className="text-[12px] font-bold text-texto-apagado">Pregunta {numero}</span>
            <span className={`text-[12px] font-semibold ${acerto ? 'text-texto-apagado' : 'text-fallo'}`}>
              {acerto ? 'Correcta' : `Respondiste ${elegida}, era ${item.respuesta_correcta}`}
            </span>
          </span>
          <span className="mt-1 block line-clamp-2 text-[14px] leading-snug text-texto">
            {item.pregunta}
          </span>
        </span>

        <ChevronDown
          aria-hidden
          className={`mt-1 h-4 w-4 shrink-0 text-texto-apagado transition-transform ${abierto ? 'rotate-180' : ''}`}
        />
      </button>

      {abierto ? (
        <div id={idPanel} className="border-t border-linea px-4 pb-5 pt-4">
          <ul className="space-y-1.5">
            {(['A', 'B', 'C', 'D'] as const).map((letra) => {
              const esCorrecta = letra === item.respuesta_correcta;
              const esTuya = letra === elegida;
              return (
                <li
                  key={letra}
                  className={`flex gap-2.5 rounded-lg px-3 py-2 text-[13.5px] leading-snug ${
                    esCorrecta
                      ? 'bg-ganado-suave text-texto'
                      : esTuya
                        ? 'bg-fallo-suave text-texto'
                        : 'text-texto-apagado'
                  }`}
                >
                  <span className="font-bold">{letra}</span>
                  <span className="flex-1">{item.opciones[letra]}</span>
                  {esCorrecta ? (
                    <span className="shrink-0 text-[11px] font-bold uppercase tracking-wide text-texto-apagado">
                      Correcta
                    </span>
                  ) : esTuya ? (
                    <span className="shrink-0 text-[11px] font-bold uppercase tracking-wide text-fallo">
                      Tu respuesta
                    </span>
                  ) : null}
                </li>
              );
            })}
          </ul>

          <div className="mt-4 rounded-medio bg-capa p-4">
            <h4 className="text-[11px] font-bold uppercase tracking-[0.14em] text-texto-apagado">
              Por qué
            </h4>
            <p className="mt-1.5 whitespace-pre-wrap text-[13.5px] leading-[1.7] text-texto">
              {explicacion}
            </p>
          </div>
        </div>
      ) : null}
    </div>
  );
}
