import type { ErrorDelDia } from '../api/esquemas';

/**
 * Which question the screen shows, and what to say when there is
 * none.
 *
 * Pulled out of the component for the reason `decidirAplicar` was
 * pulled out of the app's hook: the decision was reachable only
 * through React state, so nothing could run it. The guard that read
 * the container's source saw a correct freeze and passed while the
 * screen around it threw the answer away — a test that reads text
 * cannot see a branch that runs.
 *
 * The rule: once an answerable question has arrived, it is what we
 * show, for as long as the screen is open. Answering invalidates
 * `error-del-dia` and the server then answers `null`; reading that
 * live value swaps the card — explanation and all — for «ya la
 * respondiste» at the exact moment the learner is reading why they
 * were wrong.
 */

export type MotivoSinPregunta = 'cargando' | 'ya-respondida' | 'sin-errores';

export type Mostrada =
  | { readonly tipo: 'pregunta'; readonly pregunta: NonNullable<ErrorDelDia> }
  | { readonly tipo: 'nada'; readonly motivo: MotivoSinPregunta };

export function decidirMostrada({
  viva,
  congelada,
  cargando,
}: {
  /** What the query says right now. */
  viva: ErrorDelDia;
  /** The first answerable one this screen was given, if any. */
  congelada: ErrorDelDia;
  cargando: boolean;
}): Mostrada {
  /* A frozen question outlives loading: a refetch after answering
     flips `isPending` back on, and showing a skeleton over the
     explanation is the same bug in a different coat. */
  if (cargando && !congelada) return { tipo: 'nada', motivo: 'cargando' };

  const mostrada = congelada ?? viva;
  if (mostrada) return { tipo: 'pregunta', pregunta: mostrada };

  /* Nothing to show, and the two reasons are different: one means
     «come back tomorrow» and the other «go and make some
     mistakes». */
  return { tipo: 'nada', motivo: congelada ? 'ya-respondida' : 'sin-errores' };
}
