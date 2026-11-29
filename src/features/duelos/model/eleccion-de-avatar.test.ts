import { describe, expect, it } from 'vitest';
import { escoger, hayCambio, loGuardado } from './eleccion-de-avatar';

/**
 * The picker's rules, run rather than read.
 *
 * Every assertion here is about a failure that would look fine on
 * screen: an avatar that saved a figure the learner did not pick, a
 * «Guardar» that fires a request changing nothing, a slot 0 treated
 * as «no colour».
 */

const NADA = { figura: null, color: null } as const;

describe('lo que el servidor guarda', () => {
  it('lee la figura y el color', () => {
    expect(loGuardado({ avatar: 'zorro', avatarColor: 4 })).toEqual({
      figura: 'zorro',
      color: 4,
    });
  });

  it('el slot 0 es un color de verdad, no «sin color»', () => {
    /* índigo. Anything written with `||` reads this as unset and
       the learner's pick silently becomes the derived colour. */
    expect(loGuardado({ avatar: null, avatarColor: 0 }).color).toBe(0);
  });

  it('una figura que este build no sabe dibujar cae en las iniciales', () => {
    /* A slug added in a later release. Not an error to show: it is
       what every account had before any of this existed. */
    expect(loGuardado({ avatar: 'dragon', avatarColor: 2 })).toEqual({
      figura: null,
      color: 2,
    });
  });

  it('un color fuera de rango se trata como sin elegir, no se recorta', () => {
    /* Clamping would turn one colour into another, which is the
       bug nobody reports. */
    expect(loGuardado({ avatar: 'gato', avatarColor: 99 }).color).toBeNull();
    expect(loGuardado({ avatar: 'gato', avatarColor: -1 }).color).toBeNull();
  });

  it('un perfil sin columnas de avatar no revienta', () => {
    /* A server that predates the columns sends neither field. */
    expect(loGuardado({})).toEqual(NADA);
  });
});

describe('escoger una cosa no borra la otra', () => {
  it('elegir color conserva la figura', () => {
    /* The one that matters most: both travel in one request, so a
       picker that drops the figure saves a change nobody made. */
    const tras = escoger({ figura: 'zorro', color: null }, { color: 3 });
    expect(tras).toEqual({ figura: 'zorro', color: 3 });
  });

  it('elegir figura conserva el color', () => {
    const tras = escoger({ figura: null, color: 3 }, { figura: 'buho' });
    expect(tras).toEqual({ figura: 'buho', color: 3 });
  });

  it('volver a las iniciales conserva el color elegido', () => {
    /* `null` here is a choice — «my initials» — and not an absence.
       The colour must survive it. */
    const tras = escoger({ figura: 'zorro', color: 5 }, { figura: null });
    expect(tras).toEqual({ figura: null, color: 5 });
  });

  it('volver al color automático conserva la figura', () => {
    const tras = escoger({ figura: 'zorro', color: 5 }, { color: null });
    expect(tras).toEqual({ figura: 'zorro', color: null });
  });
});

describe('cuándo hay algo que guardar', () => {
  it('nada cambió: no hay nada que guardar', () => {
    /* A «Guardar» that fires a request doing nothing and then
       reports success teaches the learner to distrust the word. */
    expect(hayCambio({ figura: 'zorro', color: 2 }, { figura: 'zorro', color: 2 })).toBe(false);
  });

  it('cambió la figura', () => {
    expect(hayCambio({ figura: 'gato', color: 2 }, { figura: 'zorro', color: 2 })).toBe(true);
  });

  it('cambió el color', () => {
    expect(hayCambio({ figura: 'zorro', color: 0 }, { figura: 'zorro', color: 2 })).toBe(true);
  });

  it('pasar de automático al slot 0 es un cambio', () => {
    /* Both read as «falsy» and they are different states: one is
       the colour derived from the alias, the other is índigo
       chosen on purpose. */
    expect(hayCambio({ figura: null, color: 0 }, { figura: null, color: null })).toBe(true);
  });
});
