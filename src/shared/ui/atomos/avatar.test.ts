import { readFileSync } from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { colorAvatar, colorAvatarSinNombre, colorTintaDeAvatar } from '../tokens';
import { soloCodigo } from '../../arquitectura/leer-fuente';

/**
 * The avatar's colours exist, and say the same thing twice.
 *
 * Three files hold this palette and all three have to agree:
 *
 *  - `tokens.ts` has the hex, which is what the app and any chart
 *    read.
 *  - `index.css` has the same colours as HSL custom properties.
 *  - `tailwind.config.ts` turns those into `bg-avatar-N`.
 *
 * Both failures this guards against have already shipped in this
 * repo. A hex that drifts between two files is a colour somebody
 * changes once — the friend recognised by colour in the app becomes a
 * different colour in the browser, and the colour has stopped being a
 * way to recognise anybody. And a class with no definition behind it
 * renders nothing at all, silently: `h-control w-control` was written
 * against a config that defined only `minHeight.control`, and shipped
 * an exit button measuring 16×16px. TypeScript cannot see it, the
 * linter cannot see it, the page renders.
 */

const RAIZ = path.resolve(new URL('../../../..', import.meta.url).pathname);
const leer = (ruta: string) => readFileSync(path.join(RAIZ, ruta), 'utf8');

const css = leer('src/index.css');
const tailwind = leer('tailwind.config.ts');

/** `h s% l%` back to `#rrggbb`, so the two files can be compared. */
function hslAHex(hsl: string): string {
  const m = hsl.trim().match(/^([\d.]+)\s+([\d.]+)%\s+([\d.]+)%$/);
  if (!m) throw new Error(`no es un HSL de Tailwind: «${hsl}»`);

  const h = Number(m[1]) / 360;
  const s = Number(m[2]) / 100;
  const l = Number(m[3]) / 100;

  const f = (n: number) => {
    const k = (n + h * 12) % 12;
    const a = s * Math.min(l, 1 - l);
    const v = l - a * Math.max(-1, Math.min(k - 3, Math.min(9 - k, 1)));
    return Math.round(v * 255);
  };

  return (
    '#' +
    [f(0), f(8), f(4)]
      .map((n) => n.toString(16).padStart(2, '0'))
      .join('')
      .toUpperCase()
  );
}

function variableCss(nombre: string): string {
  const m = css.match(new RegExp(`--${nombre}:\\s*([^;]+);`));
  expect(m, `falta la variable --${nombre} en src/index.css`).toBeTruthy();
  return m![1]!.trim();
}

describe('los colores del avatar están definidos una sola vez', () => {
  it('cada color del token tiene su variable CSS con el mismo valor', () => {
    colorAvatar.forEach((hex, i) => {
      /* Rounded through HSL and back, so a one-unit difference from
         the conversion is not a failure. Anything further apart is
         somebody having changed one file and not the other. */
      expect(hslAHex(variableCss(`avatar-${i}`)), `--avatar-${i} no coincide con colorAvatar[${i}]`).toBe(
        hex.toUpperCase(),
      );
    });
  });

  it('el gris de «nadie todavía» y la tinta también', () => {
    expect(hslAHex(variableCss('avatar-sin-nombre'))).toBe(colorAvatarSinNombre.toUpperCase());
    expect(hslAHex(variableCss('avatar-tinta'))).toBe(colorTintaDeAvatar.toUpperCase());
  });
});

describe('las clases que el avatar escribe existen de verdad', () => {
  /* The whole point. A class Tailwind cannot resolve renders nothing
     and reports nothing. */
  /* Comments stripped. The template form below is written out in
     Avatar.tsx's own comment to say «never do this», and reading it
     there is how six earlier guards in this repo passed a planted
     regression. */
  const avatar = soloCodigo(leer('src/shared/ui/atomos/Avatar.tsx'));

  it('tailwind define las ocho que el componente nombra', () => {
    for (let i = 0; i < colorAvatar.length; i += 1) {
      expect(avatar, `Avatar.tsx ya no nombra bg-avatar-${i}`).toContain(`'bg-avatar-${i}'`);
      expect(tailwind, `tailwind.config.ts no define avatar-${i}`).toMatch(
        new RegExp(`'${i}':\\s*'hsl\\(var\\(--avatar-${i}\\)\\)'`),
      );
    }
  });

  it('define también sin-nombre y tinta', () => {
    expect(tailwind).toMatch(/'sin-nombre':\s*'hsl\(var\(--avatar-sin-nombre\)\)'/);
    expect(tailwind).toMatch(/tinta:\s*'hsl\(var\(--avatar-tinta\)\)'/);
  });

  it('no construye el nombre de la clase con una plantilla', () => {
    /* `bg-avatar-${n}` is the failure this file exists for: Tailwind
       compiles what it can read in the source, so an interpolated
       class name never reaches the stylesheet and the tile renders
       unpainted. */
    expect(
      /bg-avatar-\$\{/.test(avatar),
      'el fondo del avatar se arma con una plantilla: Tailwind nunca compila esa clase',
    ).toBe(false);
  });

  it('no pasa un color por style, que vencería a la clase', () => {
    /* An inline colour beats a compiled class. Mixing the two is how
       this repo once shipped a button with no fill. */
    expect(/style=\{\{[^}]*(background|stroke|color)/i.test(avatar)).toBe(false);
  });
});

describe('el tamaño del avatar no se queda sin definir', () => {
  const avatar = soloCodigo(leer('src/shared/ui/atomos/Avatar.tsx'));

  it('las cajas usan medidas que Tailwind resuelve', () => {
    /* `h-10` is core, the bracket values are arbitrary and always
       resolve. What must not appear is a named size — `h-avatar`,
       `h-control` — unless the config defines it, which is the exact
       shape of the 16px-button bug. */
    const nombradas = [...avatar.matchAll(/\b[hw]-([a-z][a-z-]*)\b/g)].map((m) => m[1]!);
    const permitidas = new Set(['full', 'fit', 'auto', 'screen', 'px']);

    for (const nombre of nombradas) {
      if (permitidas.has(nombre)) continue;
      expect(
        tailwind.includes(`${nombre}:`),
        `Avatar.tsx usa h-/w-${nombre} y tailwind.config.ts no lo define: se renderiza sin tamaño`,
      ).toBe(true);
    }
  });
});
