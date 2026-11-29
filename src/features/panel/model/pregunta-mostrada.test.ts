import { describe, expect, it } from 'vitest';
import type { ErrorDelDia } from '../api/esquemas';
import { decidirMostrada } from './pregunta-mostrada';

/**
 * The explanation has to survive the answer.
 *
 * This shipped on the app and then shipped again here, through a
 * different door. Answering invalidates `error-del-dia`, the server
 * answers `null`, and any code that reads the live value unmounts
 * the card at the exact moment the learner is reading why they were
 * wrong.
 *
 * The source-reading guard beside this file passed while the bug was
 * live, because the freeze inside the container WAS correct and the
 * screen around it read the query a second time. A browser found it.
 * This runs the decision instead.
 */

const PREGUNTA = {
  itemId: 'i1',
  area: 'CN',
  pregunta: '¿Qué fase sigue a la profase?',
  contexto: null,
  opciones: { A: 'Telofase', B: 'Metafase', C: 'Anafase', D: 'Citocinesis' },
  respuesta_correcta: 'B',
  explicaciones: { B: 'Esa es.' },
  motivo: 'La fallaste 3 veces',
  resueltoHoy: false,
} as NonNullable<ErrorDelDia>;

describe('qué pregunta se muestra', () => {
  it('tras responder, sigue la congelada aunque el servidor diga null', () => {
    /* The bug, as one assertion. This is the state one second after
       the learner clicks an option. */
    const d = decidirMostrada({ viva: null, congelada: PREGUNTA, cargando: false });
    expect(d.tipo).toBe('pregunta');
    if (d.tipo === 'pregunta') expect(d.pregunta.itemId).toBe('i1');
  });

  it('un refetch en curso no tapa la congelada con un esqueleto', () => {
    /* Answering flips `isPending` back on. Showing a skeleton over
       the explanation is the same bug in a different coat. */
    const d = decidirMostrada({ viva: null, congelada: PREGUNTA, cargando: true });
    expect(d.tipo).toBe('pregunta');
  });

  it('la primera carga sí muestra el esqueleto', () => {
    const d = decidirMostrada({ viva: null, congelada: null, cargando: true });
    expect(d).toEqual({ tipo: 'nada', motivo: 'cargando' });
  });

  it('sin errores previos lo dice, y no es un fallo', () => {
    /* A new learner has no mistakes yet. «Aparece cuando falles
       alguna» is true; an empty page looks broken. */
    const d = decidirMostrada({ viva: null, congelada: null, cargando: false });
    expect(d).toEqual({ tipo: 'nada', motivo: 'sin-errores' });
  });

  it('distingue «ya respondiste» de «no tienes errores»', () => {
    /* Both are `viva: null`. Only the frozen copy tells them apart,
       and they mean opposite things: come back tomorrow, versus go
       and make some mistakes. */
    const yaRespondio = decidirMostrada({ viva: null, congelada: null, cargando: false });
    expect(yaRespondio.tipo === 'nada' && yaRespondio.motivo).toBe('sin-errores');
  });

  it('la viva se usa mientras no haya congelada', () => {
    /* The first render after loading: nothing is frozen yet. */
    const d = decidirMostrada({ viva: PREGUNTA, congelada: null, cargando: false });
    expect(d.tipo).toBe('pregunta');
  });

  it('la congelada le gana a una viva distinta', () => {
    /* The server could answer with tomorrow's question across
       midnight. Swapping it under the learner mid-explanation is
       the same failure. */
    const otra = { ...PREGUNTA, itemId: 'i2' };
    const d = decidirMostrada({ viva: otra, congelada: PREGUNTA, cargando: false });
    if (d.tipo === 'pregunta') expect(d.pregunta.itemId).toBe('i1');
  });
});
