import { describe, expect, it } from 'vitest';
import type { Panel } from '../api/esquemas';
import {
  areaMasFloja,
  avanceDeNivel,
  filasDeArea,
  misionesPendientes,
  muestraRacha,
} from './reglas';

/**
 * The rules the dashboard reads by, pinned on the web too.
 *
 * These were ported from the app, where they were argued once. The
 * point of testing them again here is not distrust of the port: it
 * is that two copies of a decision drift, and the one that drifts
 * silently is the one nobody tests.
 *
 * Every case below is a claim about a learner. That is why they
 * matter: «0%» said about a subject nobody has opened is not a
 * measurement, it is a sentence passed on somebody who did nothing
 * wrong.
 */

const base: Panel = {
  streak: { currentDays: 0, longestDays: 0, nextMilestoneDays: 3, lastStudyDate: '' },
  level: { level: 1, totalXp: 0, currentXp: 0, nextLevelXp: 100 },
  timeStudied: { weekMinutes: 0, lastSessionAt: '' },
  missions: { total: 0, completed: 0, items: [] },
  areaProgress: [],
} as unknown as Panel;

const conAreas = (as: { area: string; accuracy: number; questions: number }[]): Panel =>
  ({ ...base, areaProgress: as }) as unknown as Panel;

describe('las materias', () => {
  it('una materia sin responder no es una materia floja', () => {
    /* The bug this encodes: an unpractised area and a failed area
       both rendered 0% with an empty bar, so a learner could not
       tell which was which. */
    const filas = filasDeArea(
      conAreas([
        { area: 'matematicas', accuracy: 0, questions: 0 },
        { area: 'lectura', accuracy: 40, questions: 10 },
      ]),
    );
    expect(filas[0].area).toBe('lectura');
    expect(filas[0].medida).toBe(true);
    expect(filas[1].medida).toBe(false);
  });

  it('ordena lo medido de peor a mejor', () => {
    const filas = filasDeArea(
      conAreas([
        { area: 'lectura', accuracy: 80, questions: 5 },
        { area: 'matematicas', accuracy: 20, questions: 5 },
        { area: 'ingles', accuracy: 50, questions: 5 },
      ]),
    );
    expect(filas.map((f) => f.porcentaje)).toEqual([20, 50, 80]);
  });

  it('no nombra una materia floja cuando no hay nada medido', () => {
    /* «Lo más flojo: Matemáticas» said to somebody who never
       answered a maths question is an alphabetical accident
       presented as a finding. */
    expect(areaMasFloja(conAreas([{ area: 'matematicas', accuracy: 0, questions: 0 }]))).toBeNull();
  });

  it('no nombra una materia floja cuando todo va bien', () => {
    /* At 85% and up the weakest subject is not weak. Naming one
       anyway turns the screen into something that always complains. */
    expect(
      areaMasFloja(
        conAreas([
          { area: 'lectura', accuracy: 85, questions: 20 },
          { area: 'ingles', accuracy: 92, questions: 20 },
        ]),
      ),
    ).toBeNull();
  });

  it('nombra la más floja cuando de verdad hay una', () => {
    const f = areaMasFloja(
      conAreas([
        { area: 'lectura', accuracy: 30, questions: 20 },
        { area: 'ingles', accuracy: 92, questions: 20 },
      ]),
    );
    expect(f?.area).toBe('lectura');
  });
});

describe('el nivel y la racha', () => {
  it('el avance nunca se sale de 0 a 1', () => {
    const pasado = { ...base, level: { ...base.level, currentXp: 500, nextLevelXp: 100 } };
    expect(avanceDeNivel(pasado as Panel)).toBe(1);
    const negativo = { ...base, level: { ...base.level, currentXp: -10, nextLevelXp: 100 } };
    expect(avanceDeNivel(negativo as Panel)).toBe(0);
  });

  it('una meta de cero no divide por cero', () => {
    const cero = { ...base, level: { ...base.level, currentXp: 10, nextLevelXp: 0 } };
    expect(avanceDeNivel(cero as Panel)).toBe(0);
  });

  it('una racha de cero no se muestra', () => {
    /* «0 días» to somebody who has never studied is a reproach. */
    expect(muestraRacha(base)).toBe(false);
    expect(muestraRacha({ ...base, streak: { ...base.streak, currentDays: 1 } } as Panel)).toBe(
      true,
    );
  });
});

describe('los retos', () => {
  const conMisiones = (items: unknown[]): Panel =>
    ({ ...base, missions: { total: items.length, completed: 0, items } }) as unknown as Panel;

  it('deja fuera los terminados', () => {
    /* `'done'` and `'pending'` are the only two values the server
       sends — `dashboard.service.ts` writes them from
       `cappedProgress >= mission.target`. An earlier version of
       this test used `'completed'`, a string that has never
       existed, so it passed for the wrong reason: the filter it
       was checking compared against that same invented value and
       was therefore always true. */
    const p = conMisiones([
      { id: 'a', title: 'A', status: 'done', progress: 5, target: 5, xpReward: 10 },
      { id: 'b', title: 'B', status: 'pending', progress: 1, target: 5, xpReward: 10 },
    ]);
    expect(misionesPendientes(p).map((m) => m.id)).toEqual(['b']);
  });

  it('deja fuera el marcado como terminado aunque los números no lo digan', () => {
    /* The half this test could not see before. With `'completed'`
       in the filter, a mission the server had marked done would
       stay on the list unless its numbers also said so. */
    const p = conMisiones([
      { id: 'a', title: 'A', status: 'done', progress: 2, target: 5, xpReward: 10 },
    ]);
    expect(misionesPendientes(p)).toEqual([]);
  });

  it('deja fuera el que llegó a su meta aunque el estado no lo diga', () => {
    /* Two sources for one fact: a server that marks `progress` but
       forgets `status` would otherwise show a finished challenge as
       pending forever. */
    const p = conMisiones([
      { id: 'a', title: 'A', status: 'pending', progress: 5, target: 5, xpReward: 10 },
    ]);
    expect(misionesPendientes(p)).toEqual([]);
  });

  it('pone primero el más cerca de terminar', () => {
    const p = conMisiones([
      { id: 'lejos', title: 'A', status: 'pending', progress: 1, target: 10, xpReward: 10 },
      { id: 'cerca', title: 'B', status: 'pending', progress: 4, target: 5, xpReward: 10 },
    ]);
    expect(misionesPendientes(p).map((m) => m.id)).toEqual(['cerca', 'lejos']);
  });
});
