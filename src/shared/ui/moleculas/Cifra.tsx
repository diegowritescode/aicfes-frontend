import { Texto } from '../atomos/Texto';

/**
 * A number that matters, with its unit beside it.
 *
 * 38px Nunito ExtraBold against a 13px grey label: the whole
 * hierarchy is size and weight, so the unit can sit inline without
 * competing. «15 MINUTOS», «4 CONTRA 3».
 *
 * `tono` exists because some of these are about something earned —
 * minutes won, a duel won — and green is reserved for exactly that.
 *
 * This replaces `ui-kit`'s `StatCard`, which wrapped every number in
 * its own bordered box. Six boxed numbers in a row is six things
 * competing; the design system separates them by weight instead.
 */

type Tono = 'neutro' | 'ganado' | 'acento' | 'fallo';

const COLOR: Record<Tono, string> = {
  neutro: 'text-texto',
  ganado: 'text-ganado',
  acento: 'text-acento-texto',
  fallo: 'text-fallo',
};

export function Cifra({
  valor,
  unidad,
  tono = 'neutro',
}: {
  valor: string | number;
  /** The label under it. Short: «MINUTOS», «RACHA», «XP». */
  unidad?: string;
  tono?: Tono;
}) {
  return (
    <div>
      <Texto estilo="cifra" como="p" className={COLOR[tono]}>
        {valor}
      </Texto>
      {unidad ? (
        <Texto estilo="rotulo" como="p" className="mt-0.5">
          {unidad}
        </Texto>
      ) : null}
    </div>
  );
}
