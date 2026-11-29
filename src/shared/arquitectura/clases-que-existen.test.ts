import { describe, expect, it } from 'vitest';
import { readFileSync, readdirSync, statSync } from 'node:fs';
import path from 'node:path';

/**
 * A class that resolves to nothing fails silently.
 *
 * `h-control w-control` on the exam's exit button looked exactly
 * like working code and rendered a 16×16 target, because the token
 * config defined `minHeight.control` and not `height.control`.
 * TypeScript cannot see it, the linter cannot see it, and the page
 * still renders — a browser measuring the button is what found it.
 *
 * So: every custom spacing or sizing class used anywhere in `src`
 * has to exist in `tailwind.config.ts`. This only covers OUR names,
 * not Tailwind's own scale, which is the set that can go missing.
 */

const RAIZ = path.resolve(new URL('../..', import.meta.url).pathname);
const CONFIG = readFileSync(path.join(RAIZ, '..', 'tailwind.config.ts'), 'utf-8');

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
    else if (/\.tsx$/.test(e) && !/\.test\./.test(e)) salida.push(completo);
  }
  return salida;
}

/** Which config block a prefix reads from. */
const BLOQUE: Record<string, string> = {
  'min-h': 'minHeight',
  h: 'height',
  w: 'width',
  'max-w': 'maxWidth',
  rounded: 'borderRadius',
};

/** Our own token names, the ones that can be missing. Tailwind's
    built-in scale (`h-4`, `w-full`, `rounded-lg`) is not our
    problem, and neither is an arbitrary value in brackets. */
const NUESTROS = ['control', 'boton', 'opcion', 'lectura', 'chico', 'medio', 'tarjeta', 'pildora'];

function definidoEnConfig(bloque: string, nombre: string): boolean {
  /* The block, then the key inside it. A key defined in `minHeight`
     does not make `h-` work, which is the whole bug. */
  const m = CONFIG.match(new RegExp(`${bloque}:\\s*\\{([^}]*)\\}`));
  if (!m) return false;
  return new RegExp(`(^|\\s|')${nombre}'?:`, 'm').test(m[1]);
}

describe('las clases de tamaño existen de verdad', () => {
  it('cada clase nuestra está definida en su bloque del config', () => {
    const rotas: string[] = [];
    for (const archivo of archivos(RAIZ)) {
      const texto = readFileSync(archivo, 'utf-8');
      for (const [prefijo, bloque] of Object.entries(BLOQUE)) {
        for (const nombre of NUESTROS) {
          const clase = `${prefijo}-${nombre}`;
          /* Word boundary both sides: `h-control` must not match
             inside `min-h-control`. */
          if (!new RegExp(`(^|[\\s"'\`])${clase}([\\s"'\`]|$)`, 'm').test(texto)) continue;
          if (!definidoEnConfig(bloque, nombre)) {
            rotas.push(`${path.relative(RAIZ, archivo)}: ${clase} (falta ${bloque}.${nombre})`);
          }
        }
      }
    }
    expect([...new Set(rotas)]).toEqual([]);
  });

  it('el config define las dos caras de un control cuadrado', () => {
    /* An icon button is square and needs both. Pinned so removing
       one does not quietly shrink every such button to its
       content. */
    expect(definidoEnConfig('minHeight', 'control')).toBe(true);
    expect(definidoEnConfig('height', 'control')).toBe(true);
    expect(definidoEnConfig('width', 'control')).toBe(true);
  });
});
