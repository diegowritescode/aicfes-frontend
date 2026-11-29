/**
 * Measures the real pages in a real browser.
 *
 * This exists because the test suite cannot do what it does. Every
 * guard in `src/shared/arquitectura` reads source, and source does
 * not have a layout: it cannot see a button that computes to 41px,
 * a grid that resolves to 155px columns inside a 560px frame, a
 * switch knob sticking 4px out of its track, or a rail whose white
 * surface stops at the fold. Each of those shipped in this project
 * and each was found here.
 *
 * It is not a test and does not run in CI — it needs a dev server,
 * a session and a backend. It is a measuring tape you pick up when
 * you have changed a layout.
 *
 * ## Running it
 *
 *   1. A dev server against a backend. The deployed one refuses a
 *      preflight from localhost, so go through the proxy:
 *
 *        VITE_API_URL=http://localhost:8081 \
 *        VITE_API_PROXY=https://aicfes-backend.deviego.xyz npm run dev
 *
 *   2. A file with one `email<TAB>password` per line, gitignored:
 *
 *        .claves-duelos-web.txt
 *
 *   3. node herramientas/medir-pantallas.mjs /duelos,/amigos
 *
 * Playwright is not a dependency of this project. Point
 * `PLAYWRIGHT` at an installation that exists, and it drives the
 * system Chrome rather than downloading a browser of its own.
 *
 * ## What it reports
 *
 * Only failures, so a clean run is a short run:
 *
 *   - horizontal overflow, which is the one layout bug a phone
 *     user cannot work around;
 *   - anything clickable under 44px, which is this design system's
 *     minimum and what a source guard cannot compute — it cannot
 *     tell a button from a pill that looks like one, and a regex
 *     that tried flagged five chips and a textarea;
 *   - console errors and page errors, which is how a blank page
 *     explains itself.
 *
 * It writes a screenshot per route per width. Read them: two of the
 * layout failures above were visible in a screenshot and invisible
 * in every number on this page.
 */

import { readFileSync } from 'node:fs';
import { mkdirSync } from 'node:fs';
import path from 'node:path';

const PLAYWRIGHT =
  process.env.PLAYWRIGHT ??
  '/Users/diegoandresramirezmejia/Dev/LDM/video-meta/node_modules/playwright/index.mjs';
const BASE = process.env.BASE ?? 'http://localhost:8081';
const CLAVES = process.env.CLAVES ?? '.claves-duelos-web.txt';
const SALIDA = process.env.SALIDA ?? '.medidas';

const RUTAS = (process.argv[2] ?? '/dashboard,/jugar,/duelos,/amigos,/perfil,/privacidad,/bloqueados')
  .split(',')
  .map((r) => r.trim())
  .filter(Boolean);

/* Phone, tablet, desktop. The tablet is not decoration: a bug lived
   exactly there once, where `md:py-7` reset the bottom padding at
   768px while the navigation bar stayed until 1024. */
const ANCHOS = [
  [390, 'telefono'],
  [768, 'tablet'],
  [1440, 'escritorio'],
];

const { chromium } = await import(PLAYWRIGHT);

/** Never printed. The file holds real credentials. */
function primeraCuenta() {
  const linea = readFileSync(CLAVES, 'utf8').trim().split('\n')[0] ?? '';
  const [email, clave] = linea.split('\t');
  if (!email || !clave) {
    throw new Error(`${CLAVES} debe tener «correo<TAB>contraseña» en la primera línea`);
  }
  return { email, clave };
}

async function entrar(contexto, cuenta) {
  const pagina = await contexto.newPage();
  const problemas = [];
  pagina.on('pageerror', (e) => problemas.push(`pageerror ${e.message}`));
  pagina.on('console', (m) => {
    if (m.type() === 'error') problemas.push(`console ${m.text().slice(0, 220)}`);
  });

  await pagina.goto(`${BASE}/login`, { waitUntil: 'domcontentloaded' });
  await pagina.fill('input[type="email"], input[name="email"]', cuenta.email);
  await pagina.fill('input[type="password"]', cuenta.clave);
  await pagina.click('button[type="submit"]');
  await pagina
    .waitForURL((u) => !u.pathname.includes('/login'), { timeout: 20000 })
    .catch(() => undefined);

  return { pagina, problemas };
}

mkdirSync(SALIDA, { recursive: true });

const cuenta = primeraCuenta();
const navegador = await chromium.launch({ channel: 'chrome' });
let fallos = 0;

for (const [ancho, nombre] of ANCHOS) {
  const contexto = await navegador.newContext({ viewport: { width: ancho, height: 950 } });
  const { pagina, problemas } = await entrar(contexto, cuenta);

  for (const ruta of RUTAS) {
    await pagina.goto(`${BASE}${ruta}`, { waitUntil: 'networkidle' });
    /* Long enough for react-query's retries. A three-second wait
       once reported «shows nothing» for a screen that rendered its
       error correctly at twelve. */
    await pagina.waitForTimeout(2500);

    const medida = await pagina.evaluate(() => ({
      url: location.pathname,
      desborda: document.documentElement.scrollWidth > document.documentElement.clientWidth,
      chicos: [
        ...document.querySelectorAll(
          'button,a[href],input,textarea,select,[role="switch"],[role="radio"],[role="button"]',
        ),
      ]
        .map((e) => {
          /* An `sr-only` input inside a label is not the target —
             the label is, and clicking the label activates the
             input. Measuring the input reports 1×1 for a 58px tile
             and buries the real findings in noise. Measured once in
             a browser against the avatar picker, which is 33 of
             them. */
          const etiqueta = e.closest('label');
          const medido = etiqueta ?? e;
          return {
            caja: medido.getBoundingClientRect(),
            nombre: (e.getAttribute('aria-label') || medido.textContent || '').trim().slice(0, 36),
          };
        })
        /* Zero-sized means hidden, not small. */
        .filter((x) => x.caja.width > 0 && x.caja.height > 0 && x.caja.height < 44)
        .map((x) => `${x.nombre || '(sin texto)'} ${Math.round(x.caja.width)}x${Math.round(x.caja.height)}`),
    }));

    const notas = [];
    if (medida.url !== ruta) notas.push(`redirigió a ${medida.url}`);
    if (medida.desborda) notas.push('DESBORDA horizontalmente');
    if (medida.chicos.length) notas.push(`controles <44px: ${medida.chicos.join(' ; ')}`);

    if (notas.length) {
      fallos += 1;
      console.log(`${nombre.padEnd(11)} ${ruta}  ${notas.join(' | ')}`);
    }

    await pagina.screenshot({
      path: path.join(SALIDA, `${ruta.replace(/\//g, '_') || '_raiz'}-${nombre}.png`),
    });
  }

  if (problemas.length) {
    fallos += 1;
    console.log(`${nombre.padEnd(11)} errores de consola:`);
    for (const p of [...new Set(problemas)].slice(0, 6)) console.log(`  - ${p}`);
  }

  await contexto.close();
}

await navegador.close();

console.log(
  fallos === 0
    ? `sin hallazgos en ${RUTAS.length} rutas × ${ANCHOS.length} anchos. Capturas en ${SALIDA}/`
    : `\n${fallos} hallazgo(s). Mira las capturas en ${SALIDA}/ — dos de los peores fallos de layout de este proyecto solo se veían ahí.`,
);

process.exitCode = fallos === 0 ? 0 : 1;
