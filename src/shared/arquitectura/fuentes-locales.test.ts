import { readFileSync } from 'node:fs';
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
       same way and read as «the design is broken». */
    const externas = [...css.matchAll(/@import\s+url\(\s*["']?(https?:[^"')]+)/g)].map(
      (m) => m[1]!,
    );
    expect(externas, `estas hojas vienen de fuera y la CSP las bloquea: ${externas.join(', ')}`)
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
