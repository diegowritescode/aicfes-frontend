import { X } from 'lucide-react';

/**
 * The exam's top bar.
 *
 * The old header carried three progress indicators at once — a time
 * bar, a question bar and a clock — plus a logo link that threw the
 * attempt away on a single click with no warning. On a screen whose
 * only job is to hold the learner's attention on one question, that
 * is three things competing with the question.
 *
 * What is left: how far along you are, how much time you have, and
 * one way out that asks first.
 */

export function BarraExamen({
  numero,
  total,
  tiempo,
  limite,
  restante,
  onSalir,
}: {
  numero: number;
  total: number;
  /** Seconds elapsed, shown when there is no time limit. */
  tiempo: string;
  /** Total seconds allowed, or null in untimed practice. */
  limite: number | null;
  /** Seconds left, or null in untimed practice. */
  restante: { texto: string; segundos: number } | null;
  onSalir: () => void;
}) {
  const avance = Math.round((numero / total) * 100);
  const ratio = limite && restante ? Math.max(0, restante.segundos / limite) : null;

  /* Amber at 40%, alert at 20%: a learner should feel time running
     out before it has.

     `alerta` is the one place on an answering screen where red is
     right. The design system reserves it for what can actually be
     lost, and a sitting whose clock runs out IS lost — unlike a
     wrong answer, which is `fallo` and amber. */
  const colorTiempo =
    ratio === null
      ? 'bg-acento'
      : ratio <= 0.2
        ? 'bg-alerta'
        : ratio <= 0.4
          ? 'bg-fallo'
          : 'bg-ganado';

  const urgente = restante !== null && restante.segundos <= 60;

  return (
    <header className="sticky top-0 z-20 border-b border-linea bg-capa/90 backdrop-blur">
      {/* Same cap as the content below, or the bar and the
          question do not line up. */}
      <div className="mx-auto flex max-w-[640px] items-center gap-4 px-4 py-3">
        <p className="shrink-0 text-[13.5px] font-semibold tabular-nums">
          <span className="text-texto">{numero}</span>
          <span className="text-texto-apagado"> / {total}</span>
        </p>

        {/* One bar. It shows time when time is limited, because then
            time is the scarce thing; otherwise it shows progress. */}
        <div className="flex-1">
          <div
            role="progressbar"
            aria-valuenow={restante ? restante.segundos : avance}
            aria-valuemin={0}
            aria-valuemax={restante && limite ? limite : 100}
            aria-label={restante ? 'Tiempo restante' : 'Avance del examen'}
            className="h-1.5 overflow-hidden rounded-pildora bg-capa-alta"
          >
            <div
              className={`h-full rounded-pildora transition-all duration-500 ${colorTiempo}`}
              style={{ width: `${ratio !== null ? ratio * 100 : avance}%` }}
            />
          </div>
        </div>

        <p
          className={`shrink-0 font-mono text-[14px] tabular-nums ${
            urgente ? 'font-bold text-alerta' : 'text-texto-apagado'
          }`}
        >
          {restante ? restante.texto : tiempo}
        </p>

        <button
          type="button"
          onClick={onSalir}
          aria-label="Salir del examen"
          /* 44px, like everything touchable: this is the one way
             out of a sitting and it sits in a crowded row. */
          className="grid h-control w-control shrink-0 place-items-center rounded-pildora text-texto-apagado outline-none transition-colors hover:bg-capa-alta hover:text-texto
            focus-visible:ring-2 focus-visible:ring-foco focus-visible:ring-offset-2 focus-visible:ring-offset-capa"
        >
          <X className="h-4 w-4" />
        </button>
      </div>
    </header>
  );
}
