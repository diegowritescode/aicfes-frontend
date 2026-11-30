import { Marco, Texto } from '@/shared/ui';
import { TarjetaInforme } from '@/features/informe/components/TarjetaInforme';

/**
 * The week, as its own page.
 *
 * The card itself is unchanged — it decides on its own whether it
 * has anything to say and renders nothing while it loads, because a
 * skeleton for a card that may not exist is a promise the screen
 * might not keep.
 *
 * What changes is where it lives. It used to sit on the dashboard
 * between the daily question and three rows of links, on a screen
 * that already carried seven blocks. A weekly report read once a
 * week does not belong above things a learner opens every day.
 */
export default function Informe() {
  return (
    <Marco forma="lectura">
      <div className="flex flex-col gap-6">
        <div className="flex flex-col gap-1">
          <Texto estilo="titulo-grande" como="h1">
            Mi semana
          </Texto>
          <Texto estilo="apoyo">Qué mejoraste y qué te toca.</Texto>
        </div>

        <TarjetaInforme />

        {/* Under the card rather than instead of it: the card decides
            on its own whether it has anything, and this line explains
            the silence when it does not. */}
        <Texto estilo="apoyo">
          El informe se arma con lo que estudiaste en los últimos siete días. Si todavía no
          aparece, es que falta actividad de la semana.
        </Texto>
      </div>
    </Marco>
  );
}
