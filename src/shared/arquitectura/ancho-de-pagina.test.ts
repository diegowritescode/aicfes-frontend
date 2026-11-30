import { describe, expect, it } from 'vitest';
import { readFileSync, readdirSync, statSync } from 'node:fs';
import path from 'node:path';
import { anchoDePagina, riel } from '../ui/tokens';

/**
 * One page, one width, and the page says which.
 *
 * The bug this exists to catch, measured in production at 1440px
 * before it was fixed: `/duelos` opened its frame to 1100px and then
 * capped its own content at `max-w-lectura`, 560px, without
 * centring it. The result was 560px of painted content with 24px of
 * space on its left and 516px on its right — a 492px imbalance, and
 * the reason the page read as crooked. Neighbouring destinations
 * also jumped 1100 → 560 → 1100 walking down the rail, because the
 * width was decided three different ways: a route list inside the
 * frame, an `ancho` flag, and a hand-written cap inside the page.
 *
 * These guards pin the parts of that which a test can see. The
 * imbalance itself is measured in a browser, not here — a file can
 * tell you a page capped its content, not where that cap landed.
 */

const RAIZ = path.resolve(new URL('../..', import.meta.url).pathname);

function archivos(dir: string): string[] {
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
    if (statSync(completo).isDirectory()) salida.push(...archivos(completo));
    else if (/\.tsx?$/.test(e) && !/\.test\.tsx?$/.test(e)) salida.push(completo);
  }
  return salida;
}

const leer = (rel: string) => readFileSync(path.join(RAIZ, rel), 'utf8');

describe('el ancho de una página', () => {
  it('el marco no decide el ancho por una lista de rutas', () => {
    const marco = leer('shared/ui/organismos/Marco.tsx');
    /* A route list inside the frame is the shape that drifted: it
       widened `/dashboard` and `/results` and knew nothing about
       `/duelos` and `/jugar`, which widened themselves. Comments may
       still name routes — they explain the history — so this looks
       for a route string in code only. */
    const codigo = marco.replace(/\/\*[\s\S]*?\*\//g, '').replace(/\/\/.*$/gm, '');
    expect(codigo).not.toMatch(/['"]\/(dashboard|results|duelos|jugar)['"]/);
  });

  it('las dos anchuras de Tailwind son las del token', () => {
    const cfg = leer('../tailwind.config.ts');
    for (const [nombre, valor] of [
      ['pagina-lectura', anchoDePagina.lectura],
      ['pagina-rejilla', anchoDePagina.rejilla],
    ] as const) {
      const m = cfg.match(new RegExp(`'${nombre}':\\s*'(\\d+)px'`));
      expect(m, `falta la utilidad ${nombre} en tailwind.config.ts`).not.toBeNull();
      expect(Number(m![1])).toBe(valor);
    }
  });

  it('el relleno del marco es igual al ancho del riel', () => {
    /* The rail is `fixed`, so nothing reserves its strip
       automatically. If these two drift the reading column slides
       under the rail — which happened once already. */
    const cfg = leer('../tailwind.config.ts');
    const m = cfg.match(/riel:\s*'(\d+)px'/);
    expect(m, 'falta el padding `riel` en tailwind.config.ts').not.toBeNull();
    expect(Number(m![1])).toBe(riel.ancho);

    const nav = leer('shared/ui/organismos/Navegacion.tsx');
    expect(nav).toContain(`w-[${riel.ancho}px]`);
    expect(leer('shared/ui/organismos/Marco.tsx')).toContain('lg:pl-riel');
  });

  it('ninguna página vuelve a capar su propio ancho dentro del marco', () => {
    /* The exact shape of the `/duelos` bug: a page opens the frame
       wide and then caps its content narrower, which leaves the
       content stuck against one side. The frame owns the cap now.

       `max-w-lectura` on a paragraph INSIDE a page is still fine —
       that is a measure for a block of text, not for the page. So
       this only objects when a page caps the element that holds
       everything, which is what `flex-col` on the outermost wrapper
       marks. */
    const sospechosos: string[] = [];
    for (const f of archivos(path.join(RAIZ, 'pages')).concat(
      archivos(path.join(RAIZ, 'features')),
    )) {
      const src = readFileSync(f, 'utf8');
      const codigo = src.replace(/\/\*[\s\S]*?\*\//g, '').replace(/\{\/\*[\s\S]*?\*\/\}/g, '');
      if (/className="flex max-w-lectura flex-col/.test(codigo)) {
        sospechosos.push(path.relative(RAIZ, f));
      }
    }
    expect(sospechosos).toEqual([]);
  });

  it('cada página declara su forma o usa la de por defecto', () => {
    /* `ancho` is gone as a prop name on the frame. A page that still
       passes it is a page that was not migrated, and it would be
       silently ignored — the worst kind of failure, because the
       page looks fine in the diff. */
    const malos: string[] = [];
    for (const f of archivos(path.join(RAIZ, 'pages'))) {
      const src = readFileSync(f, 'utf8');
      if (/<(Marco|Layout)[^>]*\sancho(\s|>|=)/.test(src)) malos.push(path.relative(RAIZ, f));
    }
    expect(malos).toEqual([]);
  });
});
