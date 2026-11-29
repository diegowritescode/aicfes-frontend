import { describe, expect, it } from 'vitest';
import type { IcfesItem } from '@/types/icfes';
import { letraQueSeResponde, registrarRespuesta, tiempoDeRespuesta } from './respuesta';

/**
 * What answering writes down.
 *
 * The click is the answer now, so `selectAnswer` and `confirmAnswer`
 * run in the same handler. That is the whole reason this file
 * exists: two `setState` calls in one tick are queued rather than
 * applied in order, so the second one can read the state from
 * BEFORE the first. Recording the wrong letter is silent — the
 * learner sees the right verdict on screen and the history keeps
 * something else.
 */

const PREGUNTA: IcfesItem = {
  area: 'MAT',
  dificultad: 'media',
  plantilla: 'x',
  contexto: '',
  pregunta: '¿Cuál es el valor de x en 2x + 6 = 14?',
  opciones: { A: 'x = 2', B: 'x = 4', C: 'x = 6', D: 'x = 10' },
  respuesta_correcta: 'B',
  justificacion: 'Resta 6 a los dos lados y divide entre 2.',
  tags: [],
  explicaciones: {
    A: 'Dividiste antes de restar.',
    B: 'Esa es.',
    C: 'Restaste 6 a un lado solamente.',
    D: 'Sumaste en vez de restar.',
  },
} as IcfesItem;

describe('qué letra se responde', () => {
  it('la del clic gana a la guardada', () => {
    /* The bug, as one assertion. The learner clicks C while the
       stored letter is still B from the question before. */
    expect(letraQueSeResponde('C', 'B')).toBe('C');
  });

  it('en la primera respuesta de una pregunta no hay guardada', () => {
    /* Reading the stored letter here would record nothing at all,
       and `confirmAnswer` would return without writing. */
    expect(letraQueSeResponde('A', null)).toBe('A');
  });

  it('sin letra del clic, cae en la guardada', () => {
    /* The tutor's retry path confirms something chosen in an
       earlier render. */
    expect(letraQueSeResponde(undefined, 'D')).toBe('D');
  });

  it('sin ninguna de las dos, no hay respuesta', () => {
    expect(letraQueSeResponde(undefined, null)).toBeNull();
  });
});

describe('qué queda registrado', () => {
  it('guarda la letra que se respondió, no otra', () => {
    const r = registrarRespuesta({
      pregunta: PREGUNTA,
      indice: 3,
      letra: 'C',
      inicio: 1000,
      ahora: 6000,
    });
    expect(r.selectedAnswer).toBe('C');
    expect(r.correctAnswer).toBe('B');
    expect(r.isCorrect).toBe(false);
    expect(r.questionIndex).toBe(3);
  });

  it('acertar es acertar', () => {
    const r = registrarRespuesta({
      pregunta: PREGUNTA,
      indice: 0,
      letra: 'B',
      inicio: null,
      ahora: 0,
    });
    expect(r.isCorrect).toBe(true);
  });

  it('la explicación es la de la opción elegida', () => {
    /* Informative feedback is the one thing measured with a clear
       positive effect here (d = +0,33). Showing the generic
       justification where a per-option explanation exists throws
       that away. */
    const r = registrarRespuesta({
      pregunta: PREGUNTA,
      indice: 0,
      letra: 'C',
      inicio: null,
      ahora: 0,
    });
    expect(r.explanation).toBe('Restaste 6 a un lado solamente.');
  });

  it('sin explicación por opción, cae en la justificación', () => {
    const sinExplicaciones = { ...PREGUNTA, explicaciones: undefined } as IcfesItem;
    const r = registrarRespuesta({
      pregunta: sinExplicaciones,
      indice: 0,
      letra: 'C',
      inicio: null,
      ahora: 0,
    });
    expect(r.explanation).toBe('Resta 6 a los dos lados y divide entre 2.');
  });
});

describe('cuánto tardó', () => {
  it('mide desde que apareció la pregunta', () => {
    expect(tiempoDeRespuesta(1_000, 4_500)).toBe(3_500);
  });

  it('una pestaña abierta toda la tarde no cuenta entera', () => {
    /* Capped at ten minutes, or one abandoned tab drowns the
       average for every other answer. */
    expect(tiempoDeRespuesta(0, 3_600_000)).toBe(600_000);
  });

  it('un reloj que va para atrás no da tiempos negativos', () => {
    expect(tiempoDeRespuesta(5_000, 1_000)).toBe(0);
  });

  it('sin inicio no se inventa un tiempo', () => {
    /* Empty is not zero. A `0` here would say the learner answered
       instantly, which is a claim about them that may be false. */
    expect(tiempoDeRespuesta(null, 9_999)).toBeUndefined();
  });
});
