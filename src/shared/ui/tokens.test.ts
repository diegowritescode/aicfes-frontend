import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { color, control } from './tokens';

/**
 * The tokens, checked rather than trusted.
 *
 * This project had no tests at all until today, and it is the one
 * that drifted: the app shipped a validated purple system while the
 * web stayed on the blue template it was scaffolded from. So these
 * checks do two jobs.
 *
 * First they re-measure contrast here, the same way the mobile
 * project does, because a value copied by hand can be copied wrong.
 *
 * Second — and this is the one that matters for drift — they read
 * the mobile token file as text and assert the two agree. Nobody can
 * "just warm up the purple a bit" on one side only.
 */

function luminancia(hex: string): number {
  const n = hex.replace('#', '');
  const canal = (i: number) => {
    const c = parseInt(n.slice(i, i + 2), 16) / 255;
    return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  };
  return 0.2126 * canal(0) + 0.7152 * canal(2) + 0.0722 * canal(4);
}

function contraste(a: string, b: string): number {
  const [x, y] = [luminancia(a), luminancia(b)];
  return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05);
}

describe('el contraste de los tokens', () => {
  /* 4,5:1 is the AA floor for body text. */
  it.each([
    ['texto sobre fondo', color.texto, color.fondo],
    ['texto sobre capa', color.texto, color.capa],
    ['texto apagado sobre fondo', color.textoApagado, color.fondo],
    ['texto de acento sobre capa', color.acentoTexto, color.capa],
    ['blanco sobre acento', color.sobreAcento, color.acento],
    ['blanco sobre ganado', color.sobreGanado, color.ganado],
    /* 4,55:1, with nothing to spare: the pair that breaks first if
       either value is nudged. */
    ['alerta sobre alerta suave', color.alerta, color.alertaSuave],
  ])('%s pasa AA para texto', (_, frente, fondo) => {
    expect(contraste(frente, fondo)).toBeGreaterThanOrEqual(4.5);
  });

  /* 3:1 is the floor for a component's own edges and fills. */
  it.each([
    ['el acento como relleno', color.acento, color.fondo],
    ['ganado como relleno', color.ganado, color.capa],
    ['fallo como relleno', color.fallo, color.capa],
    ['el borde de un control', color.bordeControl, color.capa],
  ])('%s pasa AA para componentes', (_, frente, fondo) => {
    expect(contraste(frente, fondo)).toBeGreaterThanOrEqual(3);
  });

  /* Failing must never outweigh getting it right. */
  it('fallo no pesa más que ganado', () => {
    expect(contraste(color.fallo, color.capa)).toBeLessThanOrEqual(
      contraste(color.ganado, color.capa) + 1.2,
    );
  });
});

describe('los tamaños de control', () => {
  it('nada que se toque baja de 44', () => {
    expect(control.minimo).toBeGreaterThanOrEqual(44);
    expect(control.boton).toBeGreaterThanOrEqual(control.minimo);
    expect(control.opcion).toBeGreaterThanOrEqual(control.minimo);
  });
});

/**
 * One design system, two platforms, one set of values.
 *
 * Read as text rather than imported: the mobile file is React Native
 * and pulling it through this project's module graph would drag
 * `react-native` into a Node test run. The values are what matter,
 * and a regex over a `const` object finds them without that cost.
 */
describe('los tokens coinciden con los de la app', () => {
  const RUTA_MOVIL = path.resolve(
    new URL('../../../movil/src/shared/ui/tokens.ts', import.meta.url).pathname,
  );

  function coloresDeMovil(): Record<string, string> {
    const texto = readFileSync(RUTA_MOVIL, 'utf-8');
    const bloque = texto.match(/export const color = \{([\s\S]*?)\n\} as const;/);
    if (!bloque) throw new Error(`No encontré el bloque de color en ${RUTA_MOVIL}`);
    const salida: Record<string, string> = {};
    for (const m of bloque[1].matchAll(/^\s*([a-zA-Z]+):\s*'(#[0-9a-fA-F]{6})'/gm)) {
      salida[m[1]] = m[2];
    }
    return salida;
  }

  it('encuentra los colores de la app', () => {
    /* If the mobile file is restructured this check fails loudly,
       instead of the comparison below silently passing on {}. */
    const movil = coloresDeMovil();
    expect(Object.keys(movil).length).toBeGreaterThanOrEqual(15);
  });

  it('cada color de la web vale lo mismo que en la app', () => {
    const movil = coloresDeMovil();
    const distintos: string[] = [];
    for (const [nombre, valor] of Object.entries(color)) {
      if (!(nombre in movil)) {
        distintos.push(`${nombre}: no existe en la app`);
      } else if (movil[nombre].toLowerCase() !== valor.toLowerCase()) {
        distintos.push(`${nombre}: web ${valor} vs app ${movil[nombre]}`);
      }
    }
    expect(distintos).toEqual([]);
  });

  it('la web no se queda sin ningún color de la app', () => {
    /* The other direction. A role the app has and the web lacks is a
       screen the web cannot render in the right colour. */
    const movil = coloresDeMovil();
    const faltan = Object.keys(movil).filter((n) => !(n in color));
    expect(faltan).toEqual([]);
  });
});
