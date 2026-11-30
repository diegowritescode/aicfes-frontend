import { describe, expect, it } from 'vitest';
import { riel } from '../ui/tokens';
import { soloClases } from './leer-fuente';
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { DESTINOS, hayNavegacion } from '../ui/organismos/destinos';

/**
 * Where the app goes, and where it deliberately does not.
 *
 * The layout this replaced kept its destinations in two hand-written
 * blocks — a sidebar and a mobile strip — and they drifted: the
 * sidebar had a section called «IA y recursos» with nothing in it,
 * and the strip scrolled horizontally so the fourth destination was
 * off-screen until you dragged it. One list, two shapes, and a test
 * that the list is the only one.
 */

const RAIZ = path.resolve(new URL('../..', import.meta.url).pathname);

describe('los destinos', () => {
  it('son cinco', () => {
    /* Five is the ceiling, not a target. A sixth shrinks every label
       below legible on a phone, and anything that is not one of these
       is a setting. Changing this number is a product decision, so it
       has to be argued here first. */
    expect(DESTINOS).toHaveLength(5);
  });

  it('ninguno apunta a una ruta que no existe', () => {
    /* Three «Pronto» rows once took space in the sidebar and did
       nothing when pressed. A destination that 404s is worse: it
       looks like the app broke. */
    const rutas = readFileSync(path.join(RAIZ, 'App.tsx'), 'utf-8');
    const faltan = DESTINOS.flatMap((d) => [d.ruta, ...(d.tambien ?? [])]).filter(
      (r) => !rutas.includes(`path="${r}"`),
    );
    expect(faltan).toEqual([]);
  });

  it('ningún destino se repite', () => {
    const vistas = DESTINOS.map((d) => d.ruta);
    expect(new Set(vistas).size).toBe(vistas.length);
  });
});

describe('dónde no hay navegación', () => {
  /* One task each. A nav bar on an answering screen is an invitation
     to abandon a session halfway. On the app this is structural — the
     screens live outside the tab group — and React Router has no such
     grouping, so it is a list, and a list needs a guard. */
  it.each([
    ['la landing', '/'],
    ['entrar', '/login'],
    ['registro', '/registro'],
    ['una pregunta', '/test'],
    ['un simulacro en curso', '/simulacro/abc123'],
  ])('%s no la muestra', (_, ruta) => {
    expect(hayNavegacion(ruta)).toBe(false);
  });

  it.each([
    ['inicio', '/dashboard'],
    ['entrenar', '/generacion-especializada'],
    ['resultados', '/results'],
    ['el inicio del simulacro', '/simulacro'],
    ['los resultados de un simulacro', '/simulacro/abc123/resultados'],
  ])('%s sí la muestra', (_, ruta) => {
    expect(hayNavegacion(ruta)).toBe(true);
  });

  it('un simulacro en curso no se confunde con sus resultados', () => {
    /* The distinction that is easy to break with a loose prefix
       match: the sitting is a task, the results page is somewhere to
       navigate from. */
    expect(hayNavegacion('/simulacro/abc123')).toBe(false);
    expect(hayNavegacion('/simulacro/abc123/resultados')).toBe(true);
  });
});

describe('una tarea dentro de una ruta que sí navega', () => {
  const leerArchivo = (p: string) =>
    readFileSync(path.join(RAIZ, p), 'utf-8');

  it('el marco puede ocultar la navegación por estado', () => {
    /* `hayNavegacion` decides by route, which covers the screens
       that ARE a route. A review session is reached by state: the
       same `/repaso` URL shows a chooser and then one question at a
       time. A browser caught the bar sitting under an answering
       screen, which is an invitation to abandon it halfway. */
    const marco = leerArchivo('shared/ui/organismos/Marco.tsx');
    expect(marco).toMatch(/enTarea/);
    expect(marco).toMatch(/hayNavegacion\(pathname\) && !enTarea/);
  });

  it('el repaso en curso la pide', () => {
    expect(leerArchivo('pages/Repaso.tsx')).toMatch(/<Layout enTarea>/);
  });
});

describe('una sola lista de destinos', () => {
  const leer = (p: string) => readFileSync(path.join(RAIZ, p), 'utf-8');

  /** Class strings only, never the prose around them.

      Three guards in this file have now matched a word inside their
      own explaining comment — `lg:pb-7`, `sticky` — and passed a
      planted regression because of it. A check that reads
      documentation is not reading behaviour. */
  /* Shared with the other guards that need it. The local copy had
     already begun to differ from the one in
     `explicacion-sobrevive.test.ts`. */

  it('la barra y el riel leen la misma constante', () => {
    const fuente = leer('shared/ui/organismos/Navegacion.tsx');
    const lista = leer('shared/ui/organismos/destinos.ts');
    /* Both shapes map over DESTINOS. If one grows its own array, the
       two drift and only one of them gets the next destination. */
    expect([...fuente.matchAll(/DESTINOS\.map\(/g)]).toHaveLength(2);
    expect([...lista.matchAll(/export const DESTINOS/g)]).toHaveLength(1);
    /* And the drawing file holds no list of its own. */
    expect(fuente).not.toMatch(/const DESTINOS/);
  });

  it('el marco deja sitio para la barra inferior', () => {
    /* A fixed bar covers whatever the page ends with. Without this
       padding the last option of a question sits behind the
       navigation — the kind of bug that only appears on a phone. */
    const marco = leer('shared/ui/organismos/Marco.tsx');
    expect(marco).toMatch(/pb-20/);
    expect(marco).toMatch(/lg:pb-/);
  });

  it('el hueco de la barra termina donde termina la barra', () => {
    /* Found by a browser, not by a test like this one. `md:py-7` set
       `padding-bottom` back to 28px from 768px while the bar stayed
       until `lg` (1024px): in that band the bar measured 52px against
       28px of padding and a tablet lost the last 24px of every page.
       Tailwind resolves by breakpoint specificity, not by the order
       the classes are written.

       So: the bar hides at `lg`, and the clearance must lift at `lg`
       too — never at `md`, and never through a `py-*`, which sets
       both axes and silently wins. */
    const marco = leer('shared/ui/organismos/Marco.tsx');
    const nav = leer('shared/ui/organismos/Navegacion.tsx');

    /* The bar's own breakpoint, read from the bar. */
    expect(nav).toMatch(/lg:hidden/);

    /* Only the class strings, never the prose around them. The
       first version of this check matched `lg:pb-7` inside the
       comment above the code and passed a planted `md:pb-7` — the
       same mistake as reading a doc-comment for a behaviour. */
    const clases = marco
      .split('\n')
      .filter((l) => /'[^']*(?:px-|pt-|pb-|py-|flex-1)[^']*'/.test(l) && !l.trimStart().startsWith('*'))
      .join('\n');
    expect(clases).not.toBe('');

    /* No `py-*` at any breakpoint: that is the shape of the bug. */
    expect(clases).not.toMatch(/(?:sm:|md:|lg:|xl:|2xl:)?py-\d/);

    /* And the clearance lifts at `lg`, matching the bar — not at
       `md`, which is where it wrongly lifted. */
    expect(clases).toMatch(/pb-20 lg:pb-/);
    expect(clases).not.toMatch(/pb-20 (?:sm|md):pb-/);
  });

  it('el riel se queda quieto y se desplaza por dentro', () => {
    /* Measured at 1092px tall against an 800px window: without its
       own scroll the sign-out button sits below the fold with no way
       to reach it.

       `fixed inset-y-0` rather than `sticky`: as a flex child the
       rail stretched to the page's height, so there was nothing left
       to stick and its white surface simply stopped at the fold. A
       screenshot caught that. Pinned by shape, because both failures
       looked fine in every text-reading check. */
    const clases = soloClases(leer('shared/ui/organismos/Navegacion.tsx'));
    expect(clases).not.toBe('');
    expect(clases).toMatch(/overflow-y-auto/);
    expect(clases).toMatch(/fixed inset-y-0/);
    expect(clases).not.toMatch(/sticky/);
  });

  it('el contenido reserva exactamente el ancho del riel', () => {
    /* The rail is `fixed`, so nothing reserves its strip
       automatically. The two have to stay equal: if the padding is
       smaller the column slides under the rail, which is what an
       earlier attempt shipped and a screenshot caught.

       Both read `riel.ancho` now — the rail still writes the pixel
       value, the frame uses the `pl-riel` utility built from the
       same token. `ancho-de-pagina.test.ts` pins the utility to the
       token; this pins the rail's own width to it too, so the pair
       cannot drift from either end. */
    const nav = soloClases(leer('shared/ui/organismos/Navegacion.tsx'));
    const marco = soloClases(leer('shared/ui/organismos/Marco.tsx'));
    const anchoRiel = nav.match(/\bw-\[(\d+)px\]/);
    expect(anchoRiel, 'el riel no declara un ancho fijo').not.toBeNull();
    expect(Number(anchoRiel![1])).toBe(riel.ancho);
    expect(marco, 'el marco no reserva sitio para el riel').toMatch(/lg:pl-riel/);
  });

  it('la barra inferior se aparta del gesto del iPhone', () => {
    /* Without the safe-area inset the labels sit under the home
       indicator and the last row of any page is unreachable. */
    expect(leer('shared/ui/organismos/Navegacion.tsx')).toMatch(
      /env\(safe-area-inset-bottom\)/,
    );
  });

  it('la columna de lectura tiene tope', () => {
    /* Content ran the full width of the window: a question on a
       27-inch monitor was one line of text 1600px wide.

       The cap is `max-w-pagina-lectura` now, not `max-w-lectura`:
       560px is a paragraph measure the app also uses, and a browser
       page gets 720. What this guard cares about is unchanged —
       that the frame caps SOMETHING, and that a page cannot opt out
       of being capped at all. */
    const marco = leer('shared/ui/organismos/Marco.tsx');
    expect(marco).toMatch(/max-w-pagina-lectura/);
    expect(marco).toMatch(/max-w-pagina-rejilla/);
    /* No third option, and no escape hatch: every value of
       `FormaDePagina` has a cap. A `forma` that fell through to no
       class would put the page back to full window width. */
    expect(marco).not.toMatch(/max-w-none|max-w-full/);
  });
});
