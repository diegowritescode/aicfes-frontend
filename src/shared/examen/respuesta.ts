import type { AnswerKey, IcfesItem } from '@/types/icfes';

/**
 * What answering records, as a function that can be run in a test.
 *
 * Pulled out of `TestContext` for the reason the app pulled
 * `decidirAplicar` out of its hook: the logic that decides what gets
 * written down was reachable only through React state, so nothing
 * could check it. The context keeps the state; this keeps the rule.
 *
 * The rule matters more than it looks. Answering became one step —
 * a click selects AND confirms — so `selectAnswer` and
 * `confirmAnswer` now run in the same handler. Two `setState` calls
 * in one tick are queued, not applied in order, so reading the
 * stored letter inside the second one can see the value from BEFORE
 * the first. On a fresh question that stored letter is `null`, and
 * on a later question it is the previous answer: the learner clicks
 * C and the history records B.
 */

export interface RegistroDeRespuesta {
  questionIndex: number;
  selectedAnswer: AnswerKey;
  correctAnswer: AnswerKey;
  isCorrect: boolean;
  explanation: string;
  answeredAt: string;
  itemId?: string;
  tiempoMs?: number;
}

/**
 * Which letter the answer is actually about.
 *
 * The caller's wins. `guardada` is only a fallback for a caller that
 * confirms something chosen in an earlier render — the tutor's
 * retry path does that.
 */
export function letraQueSeResponde(
  pasada: AnswerKey | undefined,
  guardada: AnswerKey | null,
): AnswerKey | null {
  return pasada ?? guardada;
}

/** Capped at ten minutes: a tab left open over lunch would otherwise
    drown the average for every other answer. */
export function tiempoDeRespuesta(inicio: number | null, ahora: number): number | undefined {
  if (inicio === null) return undefined;
  return Math.min(Math.max(ahora - inicio, 0), 600_000);
}

export function registrarRespuesta({
  pregunta,
  indice,
  letra,
  inicio,
  ahora,
}: {
  pregunta: IcfesItem;
  indice: number;
  letra: AnswerKey;
  inicio: number | null;
  ahora: number;
}): RegistroDeRespuesta {
  return {
    questionIndex: indice,
    selectedAnswer: letra,
    correctAnswer: pregunta.respuesta_correcta,
    isCorrect: letra === pregunta.respuesta_correcta,
    explanation: pregunta.explicaciones?.[letra] || pregunta.justificacion,
    answeredAt: new Date(ahora).toISOString(),
    /* Carried so the server can attribute the answer to its topic and
       to the kind of mistake the chosen option represents. */
    itemId: pregunta.id,
    tiempoMs: tiempoDeRespuesta(inicio, ahora),
  };
}
