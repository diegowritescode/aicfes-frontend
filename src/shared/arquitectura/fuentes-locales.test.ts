import { readdirSync, readFileSync, statSync } from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { soloCodigo } from './leer-fuente';

/**
 * The fonts ship in the bundle, and nothing fetches them.
 *
 * Found in production, after a deploy that every local check had
 * called clean. The site's own Content-Security-Policy is
 * `style-src 'self' 'unsafe-inline'` and `font-src 'self' data:`,
 * so the three `@import url("https://fonts.googleapis.com/…")` in
 * `index.css` were blocked — every visitor read the site in the
 * system font while the entire type scale was built on Inter and
 * Nunito.
 *
 * **It was invisible three times over**, which is why this file
 * exists rather than a note in a README:
 *
 *  1. `npm run dev` serves no CSP, so it never happens locally.
 *  2. The console message is a warning among real errors and reads
 *     like noise.
 *  3. `document.fonts.check('700 16px Nunito')` answers `true`
 *     whether or not the font loaded — it was the first reading of
 *     this and it was a false all clear. The honest measurement is
 *     rendering a string and comparing its width against the
 *     fallback, which is what finally showed it.
 *
 * A test cannot do (3) without a browser. What it can do is pin
 * the cause: a stylesheet that reaches outside the origin cannot
 * survive this CSP, so it must not be written.
 */

const RAIZ = path.resolve(new URL('../..', import.meta.url).pathname);
/* Comments stripped, because this guard is the ninth in this repo
   to match a word inside the comment that explains why the word
   must not appear. CSS comments are `/* … *\/`, which is exactly
   what `soloCodigo` removes. */
const css = soloCodigo(readFileSync(path.join(RAIZ, 'index.css'), 'utf-8'));

/**
 * Every stylesheet in the project, not just `index.css`.
 *
 * The original guard read one file, which was the only one that
 * existed. The landing then arrived with its own `landing.css` and
 * `sections.css`, each importing fonts — and a Google import in
 * either would have shipped past this test exactly the way the
 * first one did. A guard that checks one file by name stops being
 * a guard the moment a second file appears.
 */
function hojas(dir: string, salida: string[] = []): string[] {
  let entradas: string[];
  try {
    entradas = readdirSync(dir);
  } catch {
    return salida;
  }
  for (const e of entradas) {
    if (e === 'node_modules') continue;
    const completo = path.join(dir, e);
    if (statSync(completo).isDirectory()) hojas(completo, salida);
    else if (e.endsWith('.css')) salida.push(completo);
  }
  return salida;
}

const TODAS = hojas(RAIZ).map((f) => ({
  nombre: path.relative(RAIZ, f),
  texto: soloCodigo(readFileSync(f, 'utf-8')),
}));
const html = readFileSync(path.join(RAIZ, '..', 'index.html'), 'utf-8');
const paquete = JSON.parse(readFileSync(path.join(RAIZ, '..', 'package.json'), 'utf-8')) as {
  dependencies?: Record<string, string>;
};

describe('las fuentes no se piden a un tercero', () => {
  it('la hoja de estilos no importa Google Fonts', () => {
    /* The exact line that shipped broken. */
    expect(
      css,
      'un @import a fonts.googleapis.com lo bloquea la CSP del sitio: el visitante lee con la fuente del sistema',
    ).not.toMatch(/fonts\.googleapis\.com/);
    expect(css).not.toMatch(/fonts\.gstatic\.com/);
  });

  it('el HTML tampoco las enlaza', () => {
    /* The other place a `<link rel="stylesheet">` can hide. */
    expect(html).not.toMatch(/fonts\.(googleapis|gstatic)\.com/);
  });

  it('ninguna hoja de estilos sale del origen', () => {
    /* Widened past Google on purpose: `style-src 'self'` blocks
       every external stylesheet, so the next CDN would fail the
       same way and read as «the design is broken».

       And widened past `index.css`: the landing brought two more
       stylesheets, each importing fonts of its own. */
    const externas: string[] = [];
    for (const hoja of TODAS) {
      for (const m of hoja.texto.matchAll(/@import\s+url\(\s*["']?(https?:[^"')]+)/g)) {
        externas.push(`${hoja.nombre}: ${m[1]}`);
      }
    }
    expect(externas, `estas hojas vienen de fuera y la CSP las bloquea: ${externas.join(', ')}`)
      .toEqual([]);
  });

  it('ninguna hoja del proyecto nombra a Google Fonts', () => {
    const culpables = TODAS.filter((h) => /fonts\.(googleapis|gstatic)\.com/.test(h.texto)).map(
      (h) => h.nombre,
    );
    expect(culpables, 'la CSP del sitio bloquea estas y el visitante lee con la fuente del sistema')
      .toEqual([]);
  });
});

describe('las fuentes que el diseño usa están instaladas', () => {
  const deps = paquete.dependencies ?? {};

  it('Inter, Nunito y JetBrains Mono vienen del bundle', () => {
    expect(deps['@fontsource/inter'], 'falta @fontsource/inter').toBeTruthy();
    expect(deps['@fontsource/nunito'], 'falta @fontsource/nunito').toBeTruthy();
    expect(deps['@fontsource/jetbrains-mono'], 'falta @fontsource/jetbrains-mono').toBeTruthy();
  });

  it('la landing trae sus familias variables', () => {
    /* The landing uses intermediate weights (550, 650, 900) that the
       static Fontsource files do not carry, so it ships the variable
       families as well. A missing one renders in a fallback and the
       whole page looks like somebody else's. */
    for (const paq of [
      '@fontsource-variable/nunito',
      '@fontsource-variable/inter',
      '@fontsource-variable/jetbrains-mono',
      '@fontsource/instrument-serif',
    ]) {
      expect(deps[paq], `falta ${paq}, que usa la landing`).toBeTruthy();
    }
    const landing = TODAS.find((h) => h.nombre.endsWith('landing.css'));
    expect(landing, 'no existe pages/landing/landing.css').toBeTruthy();
    for (const imp of [
      '@fontsource-variable/nunito',
      '@fontsource-variable/inter',
      '@fontsource-variable/jetbrains-mono',
      '@fontsource/instrument-serif/400-italic.css',
    ]) {
      expect(landing!.texto, `landing.css no importa ${imp}`).toContain(imp);
    }
  });

  it('se importan los pesos que el sistema nombra', () => {
    /* Inter 400/500/600/700 is the body scale, Nunito 800 is
       `font-marca`, JetBrains 400/700 is `font-mono`. A weight
       that is used and not imported falls back to a synthesised
       bold, which is the same failure in miniature. */
    for (const peso of ['inter/400', 'inter/500', 'inter/600', 'inter/700']) {
      expect(css, `falta @fontsource/${peso}`).toContain(`@fontsource/${peso}.css`);
    }
    expect(css, 'falta Nunito 800, que es font-marca').toContain('@fontsource/nunito/800.css');
    expect(css).toContain('@fontsource/jetbrains-mono/400.css');
    expect(css).toContain('@fontsource/jetbrains-mono/700.css');
  });
});
