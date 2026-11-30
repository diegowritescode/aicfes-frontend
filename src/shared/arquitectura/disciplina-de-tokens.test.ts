import { describe, expect, it } from 'vitest';
import { soloCodigo } from './leer-fuente';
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
 * The only files allowed to write a hex, and why each one is.
 *
 * Not a permanent exemption: the test below fails when a name on
 * this list stops needing to be here, so it cannot rot into an
 * excuse. Two different reasons live here and the comments say
 * which is which — one is debt, the other is physics.
 */
const PENDIENTES = [
  /* Debt. Decorative SVGs still carrying the template's blues; they
     are not on screen in any migrated view, so they wait. */
  'components/brand/Ilustraciones.tsx',
  /* Physics. An SVG `stopColor` and `fill` take a colour as a value
     and have no `className`. The hexes here ARE the tokens, and
     «los colores que no pueden ser una clase» below checks that
     they stay equal to them. */
  'components/brand/Logo.tsx',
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
    /* Pages compose; they do not define colour.
.
       `pages/landing/scene` is the one exception, and it is scenery, not
       interface: a wooden desk, an afternoon sky, a ceramic pot, the shade
       under a lamp. The design system names roles — fondo, acento, ganado —
       and no role names a plant. Those files are checked by the test below
       instead, which is stricter than this one in the way that matters: it
       fails if a SYSTEM colour is written out there by hand, which is the
       actual defect this guard exists to catch. It caught thirteen of them
       when the landing landed. */
    const malos: string[] = [];
    for (const archivo of archivos(path.join(RAIZ, 'pages'))) {
      if (archivo.includes(`${path.sep}landing${path.sep}scene${path.sep}`)) continue;
      /* Comments stripped, like every other guard here. A comment that says
         «MAT is #4f6ef0, not the #3d6fd6 that was here» is the record of the
         fix, and flagging it would push the next person to delete the
         explanation instead of the colour. */
      const texto = soloCodigo(readFileSync(archivo, 'utf-8'));
      for (const m of texto.matchAll(/#[0-9a-fA-F]{6}\b/g)) {
        malos.push(`${relativo(archivo)}: ${m[0]}`);
      }
    }
    expect(malos).toEqual([]);
  });

  it('la escenografía del 3D no reescribe un color del sistema', () => {
    /* The scene may invent a colour for a thing the system does not name.
       It may NOT write out a colour the system already owns: that is a
       second source of truth, and moving a token would leave the 3D on the
       old value with nothing failing. Thirteen were found this way —
       `#6a57e0`, `#258055`, `#fdf3e5` and friends — all now read from
       `tokens.ts` through `scene/palette.ts`. */
    const delSistema = new Map<string, string>();
    for (const [rol, valor] of Object.entries(colorTokens)) {
      delSistema.set(String(valor).toLowerCase(), rol);
    }
    const malos: string[] = [];
    for (const archivo of archivos(path.join(RAIZ, 'pages', 'landing', 'scene'))) {
      /* `palette.ts` is where the scenery is DEFINED, and the one file that
         reads the tokens. Its own `blanco: "#ffffff"` is white light on a
         material, which equals the token `sobreGanado` by arithmetic and not
         by meaning. Every other file in the folder reads from here, so
         checking them is what catches a colour slipping back in. */
      if (path.basename(archivo) === 'palette.ts') continue;
      for (const m of soloCodigo(readFileSync(archivo, 'utf-8')).matchAll(/#[0-9a-fA-F]{6}\b/g)) {
        const rol = delSistema.get(m[0].toLowerCase());
        if (rol) malos.push(`${relativo(archivo)}: ${m[0]} es el token «${rol}»`);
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
/**
 * No opacity suffix on a token colour.
 *
 * `bg-ganado/10`, `border-acento/60`: Tailwind resolves the colour
 * and applies an alpha, which works for its own palette and throws
 * away the one thing that makes ours a system. Every token value was
 * measured for contrast before it landed — two of them changed
 * because they failed — and a faded version of a measured colour was
 * measured by nobody.
 *
 * The app bans these outright because NativeWind miscompiles them;
 * on the web they render, which is worse, because the screen looks
 * fine and the contrast is gone. There are eleven of them in the
 * study screens and every one was reaching for a soft surface the
 * design system already has.
 */
/**
 * The template's palette is gone and stays gone.
 *
 * This project was scaffolded blue-and-slate, the design system went
 * purple, and nothing failed — so 557 uses of `slate-600`,
 * `brand-bright`, `rose-500` and friends survived across 21 files
 * while the app shipped a different product's colours.
 *
 * The names still resolve: `tailwind.config.ts` aliases `brand` and
 * `cyan` onto the accent so nothing broke mid-migration. That is
 * exactly why this guard is needed — a class that renders correctly
 * and means the wrong thing is invisible. Someone greps for `fallo`
 * to find every wrong-answer colour and misses `text-amber`.
 *
 * `components/ui` is excluded: those 49 files are shadcn's, they
 * read the CSS variables, and rewriting them would make every
 * future update a merge conflict.
 */
/**
 * The colours that cannot be a class, pinned to the ones that can.
 *
 * Three places take a colour as a VALUE, not as a class: an SVG
 * `stopColor`, an SVG `fill`, and a GLSL shader. They were the last
 * blue things on a purple page — the mark in the header and the 3D
 * blob in the hero, which is the first thing anyone sees.
 *
 * They cannot import `tokens.ts` usefully (a shader string has no
 * JavaScript in it), so the values are written out and checked here
 * instead. A token that moves without these moving is a logo that
 * no longer matches the product.
 *
 * The shader is gone: the blob lived in the side panel of /login and
 * /registro, and those pages now draw the landing's toll barrier
 * instead, from CSS that reads the landing's variables.
 */
describe('los colores que no pueden ser una clase', () => {
  const leerFuente = (p: string) => readFileSync(path.join(RAIZ, p), 'utf-8');

  it('el logo lleva el acento, no el azul institucional', () => {
    const logo = leerFuente('components/brand/Logo.tsx');
    /* The A's legs. */
    expect(logo).toContain(colorTokens.acento);
    /* The barrier, in text ink: it is a bar across the page, not a
       second accent. */
    expect(logo).toContain(colorTokens.texto);
    /* The light that says the toll was paid. */
    expect(logo).toContain(colorTokens.luzDePaso);
    /* The institutional blue and the template's cyan and lime. */
    for (const viejo of ['#0A6CBF', '#004884', '#2FD4E3', '#B8E62E']) {
      expect(logo).not.toContain(viejo);
    }
  });

  /* The same three strokes are drawn twice: here as values, and on
     the landing as `.mark-*` classes in `landing.css`. Two copies of
     one mark is how a brand drifts — the app's A goes on wearing a
     colour the landing's A stopped wearing, and nothing fails. */
  it('la marca de la landing y la de la app son del mismo color', () => {
    const css = leerFuente('pages/landing/landing.css');
    const pares: [string, string][] = [
      ['--acento', colorTokens.acento],
      ['--ink', colorTokens.texto],
    ];
    for (const [variable, valor] of pares) {
      const m = css.match(new RegExp(`${variable}:\\s*(#[0-9a-fA-F]{6})`));
      expect(m, `${variable} no está definida en landing.css`).not.toBeNull();
      expect(m![1].toLowerCase()).toBe(valor.toLowerCase());
    }
    /* The dot is a literal in the stylesheet, not a variable. */
    expect(css).toContain(colorTokens.luzDePaso);
  });
});

describe('la paleta de la plantilla no vuelve', () => {
  const FAMILIAS = [
    'slate', 'gray', 'zinc', 'neutral', 'stone', 'rose', 'red', 'emerald',
    'sky', 'blue', 'indigo', 'purple', 'green', 'teal', 'orange', 'yellow',
    'brand', 'wash', 'lime', 'cyan', 'amber', 'violeta', 'magenta', 'ink',
  ];

  it('ninguna página ni componente nuestro usa un color de la plantilla', () => {
    const patron = new RegExp(
      `\\b(?:bg|text|border|ring|divide|from|to|via|fill|stroke|placeholder|shadow|outline|accent|caret)-(?:${FAMILIAS.join('|')})(?:-\\d+)?(?:\\/\\d+)?\\b`,
      'g',
    );
    const malos: string[] = [];
    for (const archivo of [
      ...archivos(path.join(RAIZ, 'pages')),
      ...archivos(path.join(RAIZ, 'components')),
      ...archivos(path.join(RAIZ, 'shared')),
    ]) {
      /* shadcn's own primitives are not ours to rewrite. */
      if (archivo.includes(`${path.sep}components${path.sep}ui${path.sep}`)) continue;
      /* Comments explain why a colour WAS wrong; the code is what is
         being checked. Block comments come out whole rather than
         line by line — a continuation line carries no `*`, and a
         per-line test misses it. That is not hypothetical: this
         guard's first run flagged a `to-cyan` inside its own
         explanation of why the cyan was removed. Four guards in this
         repo have now matched their own prose. */
      const texto = readFileSync(archivo, 'utf-8')
        .replace(/\/\*[\s\S]*?\*\//g, '')
        .replace(/^\s*\/\/.*$/gm, '');
      for (const m of texto.matchAll(patron)) {
        malos.push(`${relativo(archivo)}: ${m[0]}`);
      }
    }
    expect([...new Set(malos)]).toEqual([]);
  });
});

describe('la opacidad no se le pone a un token', () => {
  const ROLES = [
    'fondo', 'capa', 'capa-alta', 'linea', 'borde-control', 'texto',
    'texto-apagado', 'acento', 'acento-texto', 'acento-suave', 'ganado',
    'ganado-suave', 'fallo', 'fallo-suave', 'alerta', 'alerta-suave', 'foco',
  ];

  it('ningún componente diluye un color del sistema', () => {
    const malos: string[] = [];
    const patron = new RegExp(
      `\\b(?:bg|text|border|ring|divide|from|to|via)-(?:${ROLES.join('|')})\\/\\d+`,
      'g',
    );
    for (const archivo of [
      ...archivos(path.join(RAIZ, 'pages')),
      ...archivos(path.join(RAIZ, 'components')),
      ...archivos(path.join(RAIZ, 'shared')),
    ]) {
      /* Comments stripped. This guard matched `bg-fondo/95` inside
         the comment in `BarraRespuesta.tsx` that exists to say why
         that class was removed — the eighth guard in this repo to
         read its own documentation and report it as a defect. */
      for (const m of soloCodigo(readFileSync(archivo, 'utf-8')).matchAll(patron)) {
        malos.push(`${relativo(archivo)}: ${m[0]}`);
      }
    }
    expect(malos).toEqual([]);
  });
});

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
