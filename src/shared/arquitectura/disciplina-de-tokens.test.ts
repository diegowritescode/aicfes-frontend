import { describe, expect, it } from 'vitest';
import { readFileSync, readdirSync, statSync } from 'node:fs';
import path from 'node:path';
import { color as colorTokens } from '../ui/tokens';

/**
 * No loose hex, and no second palette.
 *
 * One stray `#1d4ed8` is how a design system quietly stops being the
 * source of truth. This project is the proof: it was scaffolded blue,
 * the design system went purple, and nothing failed — so the blue
 * stayed for months in the files below.
 *
 * The rule is scoped to what has been migrated rather than to the
 * whole tree, deliberately. A guard that fails on day one gets
 * switched off on day one. `PENDIENTES` is the list of files that
 * still carry template colours; it shrinks as the redesign lands and
 * the test fails if a name on it no longer needs to be there.
 */

const RAIZ = path.resolve(new URL('../..', import.meta.url).pathname);

function archivos(dir: string, filtro = /\.tsx?$/): string[] {
  const salida: string[] = [];
  let entradas: string[];
  try {
    entradas = readdirSync(dir);
  } catch {
    return salida;
  }
  for (const e of entradas) {
    if (e === 'node_modules') continue;
    const completo = path.join(dir, e);
    if (statSync(completo).isDirectory()) salida.push(...archivos(completo, filtro));
    else if (filtro.test(e) && !/\.test\.tsx?$/.test(e)) salida.push(completo);
  }
  return salida;
}

const relativo = (p: string) => path.relative(RAIZ, p);

/**
 * Files that still hold template colours, with the step that clears
 * them. Not a permanent exemption: the test below fails when one of
 * these stops needing to be here, so the list cannot rot into an
 * excuse.
 */
const PENDIENTES = [
  'components/brand/Logo.tsx',
  'components/brand/Ilustraciones.tsx',
];

describe('la disciplina de los tokens', () => {
  it('ningún componente de shared/ui escribe un hex', () => {
    const malos: string[] = [];
    for (const archivo of ['atomos', 'moleculas', 'organismos'].flatMap((d) =>
      archivos(path.join(RAIZ, 'shared', 'ui', d)),
    )) {
      const texto = readFileSync(archivo, 'utf-8');
      for (const m of texto.matchAll(/#[0-9a-fA-F]{6}\b/g)) {
        malos.push(`${relativo(archivo)}: ${m[0]}`);
      }
    }
    expect(malos).toEqual([]);
  });

  it('ninguna página escribe un hex', () => {
    /* Pages compose; they do not define colour. */
    const malos: string[] = [];
    for (const archivo of archivos(path.join(RAIZ, 'pages'))) {
      const texto = readFileSync(archivo, 'utf-8');
      for (const m of texto.matchAll(/#[0-9a-fA-F]{6}\b/g)) {
        malos.push(`${relativo(archivo)}: ${m[0]}`);
      }
    }
    expect(malos).toEqual([]);
  });

  it('solo los pendientes conocidos llevan hex', () => {
    const conHex = archivos(path.join(RAIZ, 'components'))
      .filter((a) => /#[0-9a-fA-F]{6}\b/.test(readFileSync(a, 'utf-8')))
      .map(relativo)
      .sort();
    expect(conHex).toEqual([...PENDIENTES].sort());
  });

  it('la lista de pendientes no tiene nombres de más', () => {
    /* The list must describe reality. A file that was cleaned up and
       left on the list makes the guard above weaker than it reads. */
    const sobran = PENDIENTES.filter((p) => {
      try {
        return !/#[0-9a-fA-F]{6}\b/.test(readFileSync(path.join(RAIZ, p), 'utf-8'));
      } catch {
        return true;
      }
    });
    expect(sobran).toEqual([]);
  });
});

/**
 * One source of truth for colour, shared with the app.
 *
 * `index.css` carries the CSS variables that shadcn's primitives
 * read. They are generated from `tokens.ts`, so a value that appears
 * there and nowhere else is a colour nobody chose.
 */
describe('las variables de CSS vienen de los tokens', () => {
  const css = () => readFileSync(path.join(RAIZ, 'index.css'), 'utf-8');

  it('index.css declara una variable por cada token de color', () => {
    const texto = css();
    /* Every role, not a sample: a token with no variable is a colour
       the 49 shadcn primitives cannot reach. */
    const kebab = (n: string) => n.replace(/[A-Z]/g, (c) => '-' + c.toLowerCase());
    const faltan = Object.keys(colorTokens).filter(
      (n) => !new RegExp(`--${kebab(n)}:`).test(texto),
    );
    expect(faltan).toEqual([]);
  });

  it('las primitivas de shadcn son alias, no colores propios', () => {
    /* The point of the remap. If `--primary` holds its own triple
       instead of `var(--acento)`, a Button stops following the design
       system and nothing on screen says so. */
    const texto = css();
    for (const v of ['background', 'foreground', 'card', 'popover', 'primary', 'border', 'ring']) {
      expect(texto).toMatch(new RegExp(`--${v}:\\s*var\\(--`));
    }
  });

  it('no hay modo oscuro a medias', () => {
    /* A `.dark` block with a full second palette lived here that
       nothing ever set. Half a theme is a place for drift to hide,
       and v1 is light: the app fixes `userInterfaceStyle: "light"`. */
    expect(css()).not.toMatch(/^\s*\.dark\s*\{/m);
  });
});

describe('tailwind y los tokens', () => {
  const config = () => readFileSync(path.join(RAIZ, '..', 'tailwind.config.ts'), 'utf-8');

  it('expone cada token por su nombre de rol', () => {
    const texto = config();
    const kebab = (n: string) => n.replace(/[A-Z]/g, (c) => '-' + c.toLowerCase());
    const faltan = Object.keys(colorTokens).filter((n) => {
      const clase = kebab(n);
      return !new RegExp(`'?${clase}'?:\\s*'hsl\\(var\\(--${clase}\\)\\)'`).test(texto);
    });
    expect(faltan).toEqual([]);
  });

  it('ningún color de tailwind lleva un hex', () => {
    /* The config reads variables so a class and a primitive resolve
       to one value. A hex here is a second source of truth. */
    const bloque = config().match(/colors: \{([\s\S]*?)\n\t\t\},/);
    expect(bloque).not.toBeNull();
    expect(bloque![1]).not.toMatch(/#[0-9a-fA-F]{3,8}\b/);
  });
});
