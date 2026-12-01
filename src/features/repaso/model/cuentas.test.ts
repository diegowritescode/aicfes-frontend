import { describe, expect, it } from 'vitest';
import type { Repaso } from '../api/esquemas';
import { materiasConErrores, pendientesDe } from './cuentas';

/**
 * Las cuentas de la pantalla de repaso.
 *
 * Los datos de abajo son los de una cuenta real el 1 de diciembre de
 * 2026, leídos de la base: 53 errores pendientes —33 de Lectura
 * Crítica, 16 de Ciencias Naturales, 4 de Inglés— y una respuesta
 * que solo trae 20 preguntas porque el servidor corta ahí.
 *
 * Esa diferencia entre «lo que hay» y «lo que vino en esta página»
 * es justo donde estaba el defecto, así que es con lo que se prueba.
 */

const pregunta = (area: string, i: number) =>
  ({
    id: `i${i}`,
    area,
    enunciado: '…',
    contexto: null,
    opciones: { A: 'a', B: 'b', C: 'c', D: 'd' },
    respuesta_correcta: 'A',
    explicaciones: null,
    falladaEn: '2026-11-30T00:00:00.000Z',
    veces: 1,
  }) as never;

/* 20 preguntas: el tope del servidor, repartido como cayó. */
const UNA_PAGINA = [
  ...Array.from({ length: 15 }, (_, i) => pregunta('LC', i)),
  ...Array.from({ length: 4 }, (_, i) => pregunta('CN', 100 + i)),
  pregunta('ING', 200),
];

const DATOS: Repaso = {
  pendientes: UNA_PAGINA,
  resumen: {
    pendientes: 53,
    corregidos: 34,
    porArea: [
      { area: 'LC', pendientes: 33 },
      { area: 'CN', pendientes: 16 },
      { area: 'ING', pendientes: 4 },
    ],
  },
} as never;

describe('cuántas quedan', () => {
  it('cuenta todas, no las que cupieron en la página', () => {
    /* La pantalla decía 20 porque medía `pendientes.length`. Son 53. */
    expect(pendientesDe(DATOS, null)).toBe(53);
    expect(pendientesDe(DATOS, null)).not.toBe(DATOS.pendientes.length);
  });

  it('con una materia seleccionada, cuenta esa materia entera', () => {
    /* 33, no los 15 que cupieron ni los 20 del tope. */
    expect(pendientesDe(DATOS, 'LC')).toBe(33);
    expect(pendientesDe(DATOS, 'CN')).toBe(16);
  });

  it('una materia sin errores da cero y no rompe', () => {
    expect(pendientesDe(DATOS, 'MAT')).toBe(0);
  });

  it('sin datos todavía, cero', () => {
    /* Cero mientras carga es honesto: la tarjeta no se pinta hasta
       que hay respuesta. Lo que no puede es reventar. */
    expect(pendientesDe(null, null)).toBe(0);
    expect(pendientesDe(null, 'LC')).toBe(0);
  });
});

describe('el selector de materias', () => {
  it('muestra las tres, con su total real', () => {
    const m = materiasConErrores(DATOS);
    expect(m).toEqual([
      { area: 'LC', cuantos: 33 },
      { area: 'CN', cuantos: 16 },
      { area: 'ING', cuantos: 4 },
    ]);
  });

  it('las otras materias siguen ahí aunque la página traiga una sola', () => {
    /* La mitad del defecto que no eran los números: al filtrar por
       LC la respuesta solo trae preguntas de LC, y el selector se
       quedaba con un botón. Sin salida salvo recargar. */
    const soloLC: Repaso = {
      pendientes: Array.from({ length: 20 }, (_, i) => pregunta('LC', i)),
      resumen: DATOS.resumen,
    } as never;
    expect(materiasConErrores(soloLC).map((x) => x.area)).toEqual(['LC', 'CN', 'ING']);
  });
});
