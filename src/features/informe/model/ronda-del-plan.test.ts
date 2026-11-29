import { describe, expect, it } from 'vitest';
import {
  PREGUNTAS_DEL_PLAN,
  SEGUNDOS_DEL_PLAN,
  cuerpoDeRonda,
  rondaPedida,
  temaLegible,
} from './ronda-del-plan';

/**
 * The plan's link, run rather than read.
 *
 * The app's version of this guard reads source and asserts the
 * query string is built correctly. That catches one of the two
 * ways the topic has been lost and not the other: the app's bug was
 * a link that sent only `area`, and the web's was a screen that
 * read no parameters at all. A regex over the sender cannot see the
 * receiver.
 *
 * So this tests the receiver. Every case below ends with a learner
 * who clicked «practicar ángulos» getting something other than
 * ángulos, with nothing on screen saying so.
 */

const url = (q: string) => new URLSearchParams(q);

describe('qué pide la URL', () => {
  it('un área y un tema abren una ronda de ese tema', () => {
    expect(rondaPedida(url('area=MAT&tema=ángulos'))).toEqual({
      area: 'MAT',
      tema: 'ángulos',
    });
  });

  it('un tema con espacios y tildes llega entero', () => {
    /* «descomposición en factores». Pasted raw into a query string
       these arrive truncated; the link encodes them and this is the
       other half of that. */
    const q = new URLSearchParams();
    q.set('area', 'MAT');
    q.set('tema', 'descomposición en factores');
    expect(rondaPedida(q)?.tema).toBe('descomposición en factores');
  });

  it('sin parámetros no hay ronda: es el selector de siempre', () => {
    expect(rondaPedida(url(''))).toBeNull();
  });

  it('un área sola no arranca nada', () => {
    /* That is the chooser's job and it already has a control for
       it. Starting a round here would take the choice away. */
    expect(rondaPedida(url('area=MAT'))).toBeNull();
  });

  it('un tema sin área no arranca nada', () => {
    /* The bank filters on the pair: a topic tag can repeat across
       subjects, and the weakness was recorded against both. */
    expect(rondaPedida(url('tema=ángulos'))).toBeNull();
  });

  it('un área que no existe no arranca nada', () => {
    /* A typo, or a link from a future version. Falling through to
       the chooser is honest; sending «XYZ» to the server is not. */
    expect(rondaPedida(url('area=XYZ&tema=ángulos'))).toBeNull();
  });

  it('un tema en blanco no cuenta como tema', () => {
    expect(rondaPedida(url('area=MAT&tema=%20%20'))).toBeNull();
  });
});

describe('lo que se le pide al servidor', () => {
  it('el tema viaja dentro de custom, que es donde lo lee', () => {
    /* Verified against the deployed API: `custom.tema` is accepted
       and the round comes back with questions. Outside `custom` it
       is ignored, which is the silent version of this bug. */
    const cuerpo = cuerpoDeRonda({ area: 'MAT', tema: 'ángulos' });
    expect(cuerpo.custom.tema).toBe('ángulos');
    expect(cuerpo.custom.area).toBe('MAT');
  });

  it('va en dificultad media', () => {
    /* Practice aimed at a weakness rebuilds the topic; it does not
       prove the topic is hard. */
    expect(cuerpoDeRonda({ area: 'LC', tema: 'inferencia' }).custom.dificultad).toBe('media');
  });

  it('cinco preguntas y cinco minutos', () => {
    const cuerpo = cuerpoDeRonda({ area: 'CN', tema: 'celula' });
    expect(cuerpo.custom.questions).toBe(PREGUNTAS_DEL_PLAN);
    expect(cuerpo.custom.timeLimitSeconds).toBe(SEGUNDOS_DEL_PLAN);
    /* A round the learner finishes is worth more than a long one
       they abandon. */
    expect(PREGUNTAS_DEL_PLAN).toBeLessThanOrEqual(10);
  });
});

describe('el tema como lo lee una persona', () => {
  it('los guiones son separadores, no parte del nombre', () => {
    expect(temaLegible('raices-y-potencias')).toBe('raices y potencias');
  });

  it('un tema de una palabra se queda igual', () => {
    expect(temaLegible('ángulos')).toBe('ángulos');
  });
});
