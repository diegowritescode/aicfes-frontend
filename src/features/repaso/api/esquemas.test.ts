import { describe, expect, it } from 'vitest';
import { errorPendiente, repaso } from './esquemas';

/**
 * The schemas, checked against shapes rather than trusted.
 *
 * Ported from the app, which runs Zod 4 while this project runs
 * Zod 3. The syntax compiles on both — that is what the typecheck
 * says. Whether it VALIDATES the same way is a different question,
 * and the client's whole value rests on the answer.
 */

const UN_ERROR = {
  itemId: 'it_1',
  area: 'MAT',
  pregunta: '¿Cuánto es 2 + 2?',
  contexto: null,
  opciones: { A: '3', B: '4', C: '5', D: '6' },
  respuesta_correcta: 'B',
  explicaciones: { A: 'No', B: 'Sí', C: 'No', D: 'No' },
  falladaEn: '2026-11-20T10:00:00.000Z',
  veces: 3,
};

describe('un error pendiente', () => {
  it('acepta la forma que manda el servidor', () => {
    expect(errorPendiente.safeParse(UN_ERROR).success).toBe(true);
  });

  it('acepta contexto y explicaciones nulos', () => {
    /* Not every item has a stimulus, and not every one has
       per-option explanations. Both are `null`, not absent. */
    const r = errorPendiente.safeParse({
      ...UN_ERROR,
      contexto: null,
      explicaciones: null,
    });
    expect(r.success).toBe(true);
  });

  it('rechaza un área que no existe', () => {
    /* The enum is the point: a typo in an area code would otherwise
       reach a lookup table and render «undefined». */
    expect(errorPendiente.safeParse({ ...UN_ERROR, area: 'FIS' }).success).toBe(false);
  });

  it('rechaza una respuesta correcta que no es A-D', () => {
    expect(errorPendiente.safeParse({ ...UN_ERROR, respuesta_correcta: 'E' }).success).toBe(
      false,
    );
  });

  it('rechaza un conteo que llega como texto', () => {
    /* The shape error this whole layer exists to catch: `veces` as
       a string survives all the way to an arithmetic comparison and
       sorts the review queue wrong, silently. */
    expect(errorPendiente.safeParse({ ...UN_ERROR, veces: '3' }).success).toBe(false);
  });

  it('acepta campos que el cliente todavía no usa', () => {
    /* The backend ships ahead of the client routinely. */
    const r = errorPendiente.safeParse({ ...UN_ERROR, distractorRepetido: 'C' });
    expect(r.success).toBe(true);
  });
});

describe('el repaso completo', () => {
  it('acepta una cola vacía', () => {
    /* Nothing to review is good news, not a failure. The screen has
       to be able to tell the two apart, so an empty list must
       validate. */
    const r = repaso.safeParse({
      pendientes: [],
      resumen: { pendientes: 0, corregidos: 12, porArea: [] },
    });
    expect(r.success).toBe(true);
  });

  it('acepta el resumen por área', () => {
    const r = repaso.safeParse({
      pendientes: [UN_ERROR],
      resumen: {
        pendientes: 1,
        corregidos: 4,
        porArea: [{ area: 'MAT', pendientes: 1 }],
      },
    });
    expect(r.success).toBe(true);
  });

  it('rechaza un resumen al que le falta un conteo', () => {
    const r = repaso.safeParse({
      pendientes: [],
      resumen: { pendientes: 0, porArea: [] },
    });
    expect(r.success).toBe(false);
  });
});
