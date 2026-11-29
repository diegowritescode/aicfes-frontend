import type { Area } from '@/types/icfes';

/**
 * A round aimed at one topic, read off the URL.
 *
 * The weekly plan's «Practicar» button is a link to
 * `/contrarreloj?area=MAT&tema=ángulos`, and this is what the time
 * trial screen makes of those two parameters.
 *
 * Pure and apart from the screen because the failure it guards
 * against is silent by construction. The topic has been dropped on
 * the way to the server twice already in this product: first
 * because the link only carried `area`, and underneath that because
 * `ItemBankService.draw` filtered on area and difficulty and
 * answers before the generator. Both layers typechecked, and a
 * learner who tapped «practicar ángulos» got mixed Matemáticas with
 * nothing anywhere saying so.
 *
 * The web had the same hole from the other end: `/contrarreloj`
 * read no parameters at all, so linking the plan there would have
 * opened an empty chooser.
 */

const AREAS: readonly Area[] = ['MAT', 'LC', 'CN', 'SOC', 'ING'];

/**
 * Five questions and five minutes.
 *
 * A plan action is one specific topic, and a round the learner
 * finishes is worth more than a long one they abandon. The server
 * caps both anyway.
 */
export const PREGUNTAS_DEL_PLAN = 5;
export const SEGUNDOS_DEL_PLAN = 300;

export interface RondaDelPlan {
  readonly area: Area;
  readonly tema: string;
}

/**
 * What the URL is asking for, or null for the normal chooser.
 *
 * Both parameters are required together. An `area` with no `tema`
 * is the chooser's job and already has a control for it; a `tema`
 * with no `area` cannot be drawn, because the item bank filters on
 * the pair — a topic tag can repeat across subjects, and the
 * weakness was recorded against both.
 */
export function rondaPedida(parametros: URLSearchParams): RondaDelPlan | null {
  const area = parametros.get('area');
  const tema = parametros.get('tema')?.trim();

  if (!tema) return null;
  if (!area || !AREAS.includes(area as Area)) return null;

  return { area: area as Area, tema };
}

/**
 * The body for `startTimeTrial`.
 *
 * `dificultad: 'media'` is the app's choice and the right one for
 * practice aimed at a weakness: the point is to rebuild the topic,
 * not to prove it is hard.
 */
export function cuerpoDeRonda(ronda: RondaDelPlan) {
  return {
    custom: {
      area: ronda.area,
      dificultad: 'media' as const,
      tema: ronda.tema,
      questions: PREGUNTAS_DEL_PLAN,
      timeLimitSeconds: SEGUNDOS_DEL_PLAN,
    },
  };
}

/** The topic as a learner reads it: «raices-y-potencias» is a key. */
export function temaLegible(tema: string): string {
  return tema.replace(/-/g, ' ');
}
