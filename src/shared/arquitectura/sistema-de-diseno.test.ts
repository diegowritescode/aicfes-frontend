import { describe, expect, it } from 'vitest';
import { readFileSync, readdirSync, statSync } from 'node:fs';
import path from 'node:path';
import { soloCodigo } from './leer-fuente';

/**
 * The design system, kept a system.
 *
 * Atomic design is not a folder layout; it is a set of rules about
 * what may depend on what. Without a guard the layout survives and
 * the rules rot: an atom imports a page's hook, a molecule reaches
 * for a feature, and the structure becomes decoration.
 *
 * These checks mirror `movil/src/shared/arquitectura/capas.test.ts`.
 * They run on text rather than on a module graph because the point
 * is to fail on the import line, naming the file and what it reached
 * for — a resolver error names a chain nobody can read.
 */

const UI = path.resolve(new URL('../ui', import.meta.url).pathname);
/** `src`, for the guards that look past the design system itself. */
const RAIZ = path.resolve(new URL('../..', import.meta.url).pathname);
const relativo = (f: string) => path.relative(RAIZ, f);

function archivos(dir: string): string[] {
  const salida: string[] = [];
  let entradas: string[];
  try {
    entradas = readdirSync(dir);
  } catch {
    return salida;
  }
  for (const e of entradas) {
    const completo = path.join(dir, e);
    if (statSync(completo).isDirectory()) salida.push(...archivos(completo));
    else if (/\.tsx?$/.test(e) && !/\.test\.tsx?$/.test(e)) salida.push(completo);
  }
  return salida;
}

const importes = (archivo: string): string[] =>
  [...readFileSync(archivo, 'utf-8').matchAll(/from\s+'([^']+)'/g)].map((m) => m[1]);

describe('las capas del sistema de diseño', () => {
  it('un átomo no depende de nada del sistema salvo los tokens', () => {
    /* An atom that imports a molecule is a molecule. This is the rule
       that keeps the bottom of the stack reusable. */
    const malos: string[] = [];
    for (const archivo of archivos(path.join(UI, 'atomos'))) {
      for (const imp of importes(archivo)) {
        if (/moleculas|organismos/.test(imp)) {
          malos.push(`${path.basename(archivo)} -> ${imp}`);
        }
      }
    }
    expect(malos).toEqual([]);
  });

  it('una molécula no depende de un organismo', () => {
    const malos: string[] = [];
    for (const archivo of archivos(path.join(UI, 'moleculas'))) {
      for (const imp of importes(archivo)) {
        if (/organismos/.test(imp)) malos.push(`${path.basename(archivo)} -> ${imp}`);
      }
    }
    expect(malos).toEqual([]);
  });

  it('nada del sistema importa una página, un servicio ni un contexto', () => {
    /* The direction that matters. `shared/ui` is imported BY the app;
       the moment it imports back, it stops being shareable and a
       change to a page can break a button. */
    const malos: string[] = [];
    for (const archivo of archivos(UI)) {
      for (const imp of importes(archivo)) {
        if (/(^|\/)(pages|services|context)(\/|$)/.test(imp)) {
          malos.push(`${path.relative(UI, archivo)} -> ${imp}`);
        }
      }
    }
    expect(malos).toEqual([]);
  });

  it('nada del sistema importa shadcn', () => {
    /* shadcn stays for primitives a page composes — dialog, toast,
       dropdown. If a design-system component wraps one, there are two
       answers to «what does a card look like» and the system is no
       longer the answer. */
    const malos: string[] = [];
    for (const archivo of archivos(UI)) {
      for (const imp of importes(archivo)) {
        if (/components\/ui(\/|$)/.test(imp)) {
          malos.push(`${path.relative(UI, archivo)} -> ${imp}`);
        }
      }
    }
    expect(malos).toEqual([]);
  });
});

describe('lo que el sistema promete', () => {
  const leer = (p: string) => readFileSync(path.join(UI, p), 'utf-8');

  it('el barril exporta cada componente que existe', () => {
    /* A component nobody can import is a component nobody uses, and
       the next person writes it again. */
    const barril = leer('index.ts');
    const faltan: string[] = [];
    for (const carpeta of ['atomos', 'moleculas', 'organismos']) {
      for (const archivo of archivos(path.join(UI, carpeta))) {
        if (!/\.tsx$/.test(archivo)) continue;
        const nombre = path.basename(archivo, '.tsx');
        if (!barril.includes(`/${carpeta}/${nombre}'`)) faltan.push(`${carpeta}/${nombre}`);
      }
    }
    expect(faltan).toEqual([]);
  });

  it('el foco se ve en todo lo que se puede enfocar', () => {
    /* The one thing the web needs that the app did not. A keyboard
       user has to see where they are, and the browser's default
       outline disappears against a tinted card. Every interactive
       component carries `focus-visible:ring`. */
    const sinFoco: string[] = [];
    for (const archivo of archivos(UI)) {
      const texto = readFileSync(archivo, 'utf-8');
      const interactivo = /<button|<Link|onClick=/.test(texto);
      /* The ring itself, with its width — not the prefix.
         `focus-visible:ring-offset-2` contains the string
         `focus-visible:ring`, so a looser check passed a component
         whose actual ring had been replaced by `ring-0`. Verified by
         planting exactly that. */
      if (interactivo && !/focus-visible:ring-(?:[1-8]|\[)/.test(texto)) {
        sinFoco.push(path.relative(UI, archivo));
      }
    }
    expect(sinFoco).toEqual([]);
  });

  it('nada que se toque mide menos de 44, salvo lo que lo justifica', () => {
    /* `Boton` with `tamano="compacto"` is 40px on purpose: the whole
       row is the target in those layouts, and it is never a screen's
       primary action. Pinned by name so a second exception has to be
       argued here. */
    const texto = leer('atomos/Boton.tsx');
    expect(texto).toMatch(/min-h-\[40px\]/);
    expect(texto).toMatch(/compacto/);
    expect(texto).toMatch(/min-h-boton/);
    expect(texto).toMatch(/min-h-control/);
  });

  /* A project-wide version of the check above was written and
     thrown away, and the reason is worth keeping.

     It read class strings and flagged anything that set its height
     with `py-*` and no minimum. It found the two real failures —
     `components/ui-kit` had buttons at 41 and 42px — and five false
     ones: a `Chip`, a badge, a textarea. None of those is clickable,
     and `Chip.tsx` says so in its own first line: «if it can be
     clicked it is not a Chip; it is a button».

     Source cannot tell a button from a pill that looks like one. A
     browser can: it computes the height and reads the role. That
     measurement runs in `scratchpad/duelos/anchos.mjs` against every
     route at three widths, and it is what found these two. The
     honest version of this guard is that script, not a regex — and
     writing a weaker one here would have made the suite claim a
     coverage it does not have. */

  it('el clic es la respuesta: Opcion no espera un segundo paso', () => {
    /* Settled on the app after the same question came up from real
       use. One attempt, the verdict at once. A handler wired to a
       «selected» setter instead of to the answer is the confirm
       pattern coming back. */
    const opcion = leer('moleculas/Opcion.tsx');
    expect(opcion).toMatch(/onClick=\{alTocar\}/);
    expect(opcion).not.toMatch(/'Responder'/);
    expect(opcion).not.toMatch(/'Comprobar'/);
  });

  it('la explicación toma el ancho completo', () => {
    /* It sat beside a mascot on the app and was squeezed into what
       was left. Reported from real use; the mascot is what went. */
    expect(leer('moleculas/Explicacion.tsx')).toMatch(/className=\{`w-full/);
  });
});
