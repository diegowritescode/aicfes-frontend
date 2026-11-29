/**
 * What a finished duel says happened, and why.
 *
 * Pure and separate from the screen because the browser caught the
 * screen getting it wrong in a way no test could see: a round that
 * ended 0–0 rendered «0 contra 0» above «camiloweb te ganó». The
 * server was right — a duel level on hits is decided by time, and
 * the rival had finished in 13 seconds against 14 — but the screen
 * never mentioned the rule, so the app appeared to contradict
 * itself.
 *
 * The verdict is the server's. Nothing here recomputes who won from
 * the scores: `gane` and `empate` arrive decided, and a client that
 * worked them out again would be a second opinion that eventually
 * disagrees. What this adds is the reason, which the server does
 * not send and the screen cannot invent.
 */

export interface Veredicto {
  /** The sentence under the figure. «Le ganaste a Camilo». */
  readonly dicho: string;
  /**
   * The second line, when the hits were level and the clock
   * decided. Null the rest of the time: «por tiempo» on a 4–2 is
   * noise about a rule that did not apply.
   */
  readonly porTiempo: string | null;
  /** Whether the figure may be green. Only a win is earned. */
  readonly ganado: boolean;
}

export function veredictoDeDuelo(params: {
  contra: string;
  mios: number;
  suyos: number;
  misSegundos: number;
  susSegundos: number;
  gane?: boolean;
  empate?: boolean;
}): Veredicto {
  const { contra, mios, suyos, misSegundos, susSegundos } = params;
  const gano = params.gane === true;
  const empate = params.empate === true;

  const dicho = empate
    ? `Empataste con ${contra}`
    : gano
      ? `Le ganaste a ${contra}`
      : `${contra} te ganó`;

  /* Equal hits and somebody still won: the clock broke the tie.
     Read off the scores rather than off a flag, because the server
     sends no flag for it — and the screen must not claim a tiebreak
     on a duel that was decided on hits. */
  const huboDesempate = !empate && mios === suyos;

  return {
    dicho,
    porTiempo: huboDesempate
      ? `Empataron en aciertos, así que decidió el tiempo: ${Math.round(
          misSegundos,
        )} s contra ${Math.round(susSegundos)} s.`
      : null,
    ganado: gano,
  };
}
