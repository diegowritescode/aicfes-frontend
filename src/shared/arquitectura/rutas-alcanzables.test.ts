import { readFileSync, readdirSync, statSync } from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { soloCodigo } from './leer-fuente';

/**
 * Every route has a door, and every door leads somewhere.
 *
 * Two failures, both of which shipped in this port and both of
 * which were found by clicking rather than by reading:
 *
 *  - **A route nothing links to.** `/privacidad` was ported, wired
 *    into the router, and reachable from nowhere — while the duels
 *    gate offered a button to it, which was the second failure.
 *    `/duelos` itself was the same: the navigation's «Jugar» went
 *    straight to contrarreloj, so the whole feature was
 *    unreachable from the app.
 *
 *  - **A link to a route that does not exist.** The gate's button
 *    pointed at `/privacidad` before the page was written, so the
 *    one way out of the gate was «página no encontrada».
 *
 * TypeScript sees neither: a route is a string in a JSX prop, and
 * so is a link. This test is the only thing that can.
 *
 * It reads source, which is the weaker kind of guard — but the
 * drift here IS a shape: a path written in one file and not in the
 * other. What it cannot see is whether the link renders, and that
 * limit is real: a `<Boton a="/bloqueados">` behind a condition
 * that is never true passes this and reaches nobody.
 */

const RAIZ = path.resolve(new URL('../..', import.meta.url).pathname);

function archivos(dir: string): string[] {
  const salida: string[] = [];
  for (const nombre of readdirSync(dir)) {
    const completo = path.join(dir, nombre);
    if (statSync(completo).isDirectory()) salida.push(...archivos(completo));
    else if (/\.tsx?$/.test(completo) && !/\.test\.tsx?$/.test(completo)) salida.push(completo);
  }
  return salida;
}

const fuentes = new Map(
  archivos(RAIZ).map((f) => [path.relative(RAIZ, f), soloCodigo(readFileSync(f, 'utf-8'))]),
);

const app = fuentes.get('App.tsx') ?? '';

/** Every `path="…"` the router declares, minus the catch-all. */
const rutas = [...app.matchAll(/path="(\/[^"]*)"/g)]
  .map((m) => m[1]!)
  .filter((r) => r !== '/' && !r.includes('*'));

/** Routes with a parameter: reached with an id, never as a literal. */
const conParametro = rutas.filter((r) => r.includes(':'));
const literales = rutas.filter((r) => !r.includes(':'));

/**
 * Everywhere a path can be written: a `<Boton a=…>`, a `<Link to=…>`,
 * a `navigate('…')`, the navigation's own list, a redirect.
 */
function enlaces(): string[] {
  const salida: string[] = [];
  for (const [nombre, fuente] of fuentes) {
    if (nombre === 'App.tsx') continue;
    /* The API's paths are not the router's. `pedir({ ruta:
       '/api/duelos' })` reads exactly like a link and is a request
       to a server that does not know this app has pages. */
    if (/\/api\//.test(nombre) || nombre.startsWith('core/http/')) continue;
    for (const m of fuente.matchAll(/(?:\ba|to|ruta|href)=["'](\/[^"'`]*)["']/g)) salida.push(m[1]!);
    for (const m of fuente.matchAll(/(?:navigate|ir)\(\s*[`'"](\/[^`'"$]*)/g)) salida.push(m[1]!);
    for (const m of fuente.matchAll(/ruta:\s*'(\/[^']*)'/g)) salida.push(m[1]!);
    for (const m of fuente.matchAll(/tambien:\s*\[([^\]]*)\]/g)) {
      for (const r of m[1]!.matchAll(/'(\/[^']*)'/g)) salida.push(r[1]!);
    }
    /* Template paths: `ir(\`/duelos/${id}\`)` reaches `/duelos/:id`. */
    for (const m of fuente.matchAll(/[`'"](\/[a-z-]+)\/\$\{/g)) salida.push(`${m[1]!}/:`);
  }
  /* Same exclusion by value rather than by file: `services/api.ts`
     and anything else may hold one too. */
  return salida.filter((r) => !r.startsWith('/api'));
}

/** Paths the navigation bar itself offers. */
const destinos = [...(fuentes.get('shared/ui/organismos/destinos.ts') ?? '').matchAll(
  /ruta:\s*'(\/[^']*)'/g,
)].map((m) => m[1]!);

describe('toda ruta tiene una puerta', () => {
  const escritos = enlaces();

  it('el router declara rutas', () => {
    /* A sanity check on the parsing itself: if the regex stops
       matching, every assertion below passes over an empty list. */
    expect(rutas.length).toBeGreaterThan(15);
  });

  it('ninguna pantalla queda sin enlace que la abra', () => {
    /* Reached by typing the address or by the session, not by a
       link from inside the app. `/verificar` is reached from the
       verification email's link — an external door on purpose, so no
       in-app `<Link>` points at it, by design not by omission. */
    const PUBLICAS = new Set(['/login', '/registro', '/register', '/dashboard', '/verificar']);

    const huerfanas = literales.filter(
      (r) => !PUBLICAS.has(r) && !escritos.includes(r) && !destinos.includes(r),
    );

    expect(
      huerfanas,
      `estas rutas existen pero nada las enlaza, así que nadie las abre: ${huerfanas.join(', ')}`,
    ).toEqual([]);
  });

  it('las rutas con parámetro se alcanzan con un id', () => {
    const huerfanas = conParametro.filter((r) => {
      const base = r.slice(0, r.indexOf('/:') + 2);
      return !escritos.some((e) => e.startsWith(base));
    });

    expect(huerfanas, `nadie navega a: ${huerfanas.join(', ')}`).toEqual([]);
  });
});

describe('toda puerta lleva a alguna parte', () => {
  it('ningún enlace apunta a una ruta que no existe', () => {
    const declaradas = new Set(literales);
    const prefijos = conParametro.map((r) => r.slice(0, r.indexOf('/:')));

    const rotos = [...new Set(enlaces())].filter((e) => {
      /* The landing is filtered out of `rutas` above because it is
         not a screen anybody needs a door to; a link TO it is
         still valid. */
      if (e === '/') return false;
      if (e.endsWith('/:')) return !prefijos.includes(e.slice(0, -2));
      if (declaradas.has(e)) return false;
      /* `/feedback/abc` belongs to `/feedback/:sessionId`. */
      return !prefijos.some((p) => e.startsWith(`${p}/`));
    });

    expect(
      rotos,
      `estos enlaces llevan a «página no encontrada»: ${rotos.join(', ')}`,
    ).toEqual([]);
  });
});
