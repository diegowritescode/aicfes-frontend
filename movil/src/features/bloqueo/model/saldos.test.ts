import { describe, expect, it } from 'vitest';
import {
  objetivosParaDesbloquear,
  resumenDeSaldos,
  saldosVigentes,
  textoDeSaldos,
} from './saldos';

/**
 * One balance per blocked app.
 *
 * Reported from real use: eight minutes left on Instagram, five
 * questions answered for Facebook, and the eight were gone. The
 * module says why — "A new call replaces any active unlock" — and
 * the fix is to grant per target instead.
 */

describe('a qué apps se les da tiempo', () => {
  it('solo aplicaciones', () => {
    /* A category covers apps we cannot enumerate, so granting
       against it hands out time nobody can account for. */
    const objetivos = objetivosParaDesbloquear([
      { handle: 'a1', type: 'application' },
      { handle: 'c1', type: 'category' },
      { handle: 'w1', type: 'webDomain' },
      { handle: 'a2', type: 'application' },
    ]);
    expect(objetivos).toEqual(['a1', 'a2']);
  });

  it('una selección vacía no pide nada', () => {
    expect(objetivosParaDesbloquear([])).toEqual([]);
  });
});

describe('lo que se muestra', () => {
  it('sin saldo, no dice nada', () => {
    expect(textoDeSaldos([])).toBeNull();
    expect(textoDeSaldos([{ handle: 'a', segundos: 0 }])).toBeNull();
  });

  it('con una app, da el número', () => {
    expect(textoDeSaldos([{ handle: 'a', segundos: 480 }])).toBe('Te quedan 8 minutos');
  });

  it('un minuto va en singular', () => {
    expect(textoDeSaldos([{ handle: 'a', segundos: 30 }])).toBe('Te queda 1 minuto');
  });

  it('con varias, no los suma', () => {
    /* Adding them would imply they can be spent together, and they
       cannot: each only runs down inside its own app. Saying "23
       minutos" over 8 and 15 is the same kind of lie that started
       this. */
    const texto = textoDeSaldos([
      { handle: 'a', segundos: 480 },
      { handle: 'b', segundos: 900 },
    ]);
    expect(texto).toBe('Tienes tiempo en 2 apps, hasta 15 min en una');
    expect(texto).not.toContain('23');
  });

  it('las agotadas no cuentan', () => {
    const texto = textoDeSaldos([
      { handle: 'a', segundos: 0 },
      { handle: 'b', segundos: 600 },
    ]);
    expect(texto).toBe('Te quedan 10 minutos');
  });
});

describe('el resumen', () => {
  it('toma el mayor, no el total', () => {
    const r = resumenDeSaldos([
      { handle: 'a', segundos: 120 },
      { handle: 'b', segundos: 600 },
    ]);
    expect(r).toEqual({ conTiempo: 2, minutosMaximos: 10 });
  });
});

/**
 * The shield beats the disk.
 *
 * Reported from a real phone: fifteen minutes earned, spent on
 * Instagram, Instagram shielded again — and the home screen still
 * said «15 min que te quedan». The disk records what was granted and
 * nothing updates it, because the module cannot be asked what is left
 * on a targeted grant.
 */
describe('saldos vigentes', () => {
  const QUINCE = [{ handle: 'instagram', segundos: 900 }];

  it('con el escudo puesto, no queda nada que ofrecer', () => {
    /* The exact bug. The grant is still on disk, unspent as far as
       the disk knows, and the card must not offer it. */
    expect(saldosVigentes(QUINCE, true)).toEqual([]);
    expect(textoDeSaldos(saldosVigentes(QUINCE, true))).toBeNull();
  });

  it('sin escudo, el saldo se respeta', () => {
    /* The other half: this must not become a card that never shows.
       Time was earned and the shield is down, so it is running. */
    expect(saldosVigentes(QUINCE, false)).toEqual(QUINCE);
    expect(textoDeSaldos(saldosVigentes(QUINCE, false))).toBe('Te quedan 15 minutos');
  });

  it('el escudo tapa todas las apps, no solo la que se gastó', () => {
    /* `relock`, `blockSelection` and a budget running out all end
       every targeted grant, so a shield that is up means none is
       running — not «the one I was using». */
    const dos = [
      { handle: 'instagram', segundos: 900 },
      { handle: 'facebook', segundos: 600 },
    ];
    expect(saldosVigentes(dos, true)).toEqual([]);
  });

  it('sin saldo y sin escudo sigue sin decir nada', () => {
    expect(saldosVigentes([], false)).toEqual([]);
    expect(textoDeSaldos(saldosVigentes([], false))).toBeNull();
  });
});
