import { describe, expect, it } from 'vitest';
import { veredictoDeDuelo } from './veredicto';

/**
 * The verdict, run rather than read.
 *
 * The bug this was written for was found in a browser and would
 * have survived any source-reading guard: a 0–0 round rendered
 * «camiloweb te ganó» with nothing explaining why. These tests
 * execute the decision, so a refactor that drops the tiebreak line
 * fails here instead of shipping.
 */

const base = {
  contra: 'Camilo',
  mios: 3,
  suyos: 1,
  misSegundos: 60,
  susSegundos: 90,
};

describe('lo que dice un duelo terminado', () => {
  it('una victoria se nombra y puede ir en verde', () => {
    const v = veredictoDeDuelo({ ...base, gane: true });
    expect(v.dicho).toBe('Le ganaste a Camilo');
    expect(v.ganado).toBe(true);
  });

  it('una derrota nombra a quien ganó, y nunca va en verde', () => {
    const v = veredictoDeDuelo({ ...base, mios: 1, suyos: 3, gane: false });
    expect(v.dicho).toBe('Camilo te ganó');
    /* Green means «you earned this». Spending it on a loss is how
       it stops meaning anything. */
    expect(v.ganado).toBe(false);
  });

  it('un empate se dice con palabras, no con un color', () => {
    const v = veredictoDeDuelo({ ...base, mios: 2, suyos: 2, empate: true });
    expect(v.dicho).toBe('Empataste con Camilo');
    expect(v.ganado).toBe(false);
  });
});

describe('el desempate por tiempo', () => {
  it('se explica cuando los aciertos fueron iguales', () => {
    /* The exact case the browser found: both scored nothing, and
       the screen said somebody won. */
    const v = veredictoDeDuelo({
      contra: 'camiloweb',
      mios: 0,
      suyos: 0,
      misSegundos: 14,
      susSegundos: 13,
      gane: false,
    });

    expect(v.dicho).toBe('camiloweb te ganó');
    expect(v.porTiempo).toBe(
      'Empataron en aciertos, así que decidió el tiempo: 14 s contra 13 s.',
    );
  });

  it('también cuando los dos acertaron lo mismo y no fue cero', () => {
    const v = veredictoDeDuelo({ ...base, mios: 4, suyos: 4, misSegundos: 50, susSegundos: 80, gane: true });
    expect(v.porTiempo).toContain('50 s contra 80 s');
  });

  it('no se menciona cuando los aciertos decidieron', () => {
    /* «por tiempo» on a 3–1 is noise about a rule that did not
       apply, and it would teach the wrong rule. */
    expect(veredictoDeDuelo({ ...base, gane: true }).porTiempo).toBeNull();
  });

  it('no se menciona en un empate de verdad', () => {
    /* A real tie was not broken by anything, so there is nothing to
       explain. */
    const v = veredictoDeDuelo({ ...base, mios: 2, suyos: 2, empate: true });
    expect(v.porTiempo).toBeNull();
  });

  it('redondea los segundos, nunca los muestra con decimales', () => {
    const v = veredictoDeDuelo({
      ...base,
      mios: 1,
      suyos: 1,
      misSegundos: 14.6,
      susSegundos: 13.2,
      gane: false,
    });
    expect(v.porTiempo).toContain('15 s contra 13 s');
  });
});
