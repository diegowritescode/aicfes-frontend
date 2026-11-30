// Builds AICFES's brand files: three proposed marks, and for the chosen one the logo, favicon and
// every icon the app needs (named like movil/assets so they can be dropped in).
//
//   node brand/build-brand.mjs <folder with opentype.js and @fontsource/nunito in node_modules>
//
// The wordmark is Nunito Black (the app's display face), converted to outlines so the logo does not
// depend on the font being installed. PNGs are rendered by render-brand.cjs.
import { mkdirSync, writeFileSync } from "node:fs";
import { createRequire } from "node:module";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const tools = process.argv[2];
const require = createRequire(join(tools, "package.json"));
const opentype = require("opentype.js");

export const COLOR = { acento: "#6a57e0", ink: "#1a1a24", luz: "#34d399", bg: "#f7f6fc", white: "#ffffff" };

// ---------- The three marks, on a 64 grid ----------
// A: "La A que se levanta". The crossbar is a toll barrier, lifted, with its light on.
// B: "La pausa que se abre". The app's pause sign, with one bar tilting open like a barrier.
// C: "El candado de la pregunta". An open padlock whose keyhole is a question mark.
const MARKS = {
  a: ({ legs, bar, dot }) => `
    <path d="M14.5 52.5L32 12.5L49.5 52.5" fill="none" stroke="${legs}" stroke-width="8.6" stroke-linecap="round" stroke-linejoin="round"/>
    <path d="M21 37.6L55.2 27.6" fill="none" stroke="${bar}" stroke-width="6.2" stroke-linecap="round"/>
    <circle cx="57.4" cy="26.9" r="4.4" fill="${dot}"/>`,
  b: ({ legs, bar, dot }) => `
    <rect x="11" y="14" width="11" height="36" rx="5.5" fill="${legs}"/>
    <rect x="31" y="14" width="11" height="36" rx="5.5" fill="${bar}" transform="rotate(26 36.5 50)"/>
    <circle cx="53.8" cy="14.6" r="4.2" fill="${dot}"/>`,
  c: ({ legs, bar, dot, hole }) => `
    <path d="M22 30V19a10 10 0 0 1 20 0v3.5" fill="none" stroke="${bar}" stroke-width="6" stroke-linecap="round"/>
    <rect x="12" y="29" width="40" height="27" rx="8.5" fill="${legs}"/>
    <path d="M27.6 38.2a4.6 4.6 0 1 1 6.8 4.1c-1.7 1-2.4 1.9-2.4 3.5" fill="none" stroke="${hole}" stroke-width="3.6" stroke-linecap="round"/>
    <circle cx="32" cy="50.6" r="2.4" fill="${dot}"/>`,
};

const svg = (w, h, body, extra = "") => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}"${extra}>${body}</svg>\n`;

const onLight = { legs: COLOR.acento, bar: COLOR.ink, dot: COLOR.luz, hole: COLOR.white };
const onAccent = { legs: COLOR.white, bar: COLOR.ink, dot: COLOR.luz, hole: COLOR.acento };
const onDark = { legs: "#b3a8ff", bar: COLOR.white, dot: COLOR.luz, hole: COLOR.ink };
const mono = (c) => ({ legs: c, bar: c, dot: c, hole: "transparent" });

// ---------- Wordmark ----------
const font = opentype.loadSync(join(tools, "node_modules/@fontsource/nunito/files/nunito-latin-900-normal.woff"));
function wordmark(text, size, x, baseline, fill, tracking = -0.01) {
  let cursor = x;
  const parts = [];
  for (const ch of text) {
    const g = font.charToGlyph(ch);
    const path = g.getPath(cursor, baseline, size);
    parts.push(path.toPathData(2));
    cursor += (g.advanceWidth / font.unitsPerEm) * size + tracking * size;
  }
  return { d: parts.join(""), width: cursor - x };
}

function logo(key, colors, textFill) {
  const size = 40;
  const w = wordmark("AICFES", size, 78, 46, textFill);
  const width = Math.ceil(78 + w.width + 4);
  return svg(width, 64, `<g>${MARKS[key](colors)}</g><path d="${w.d}" fill="${textFill}"/>`);
}

/* Where the mark actually sits inside its 64 box, stroke included: the
   legs span 14.5..49.5 with an 8.6 stroke, and the barrier's dot reaches
   55.2 + 4.4. Its centre is (34.9, 32.5), not (32, 32).

   This matters because Android's safe zone is a CIRCLE of 66 % of the
   canvas, and the corners of a centred 60 % SQUARE sit at 1.41× its half
   width — outside it. Scaling the 64 box and centring that box put the
   mark's far corner 356 px from the centre against a 338 px radius, so a
   round mask clipped the barrier's tip. Centring the mark itself brings
   the same 60 % scale to 333 px, inside. */
const MARCA = { x0: 14.5 - 4.3, x1: 55.2 + 4.4, y0: 12.5 - 4.3, y1: 52.5 + 4.3 };
const centroMarca = { x: (MARCA.x0 + MARCA.x1) / 2, y: (MARCA.y0 + MARCA.y1) / 2 };

function appIcon(key, size = 1024, bg = true) {
  // The mark sits in the middle 60 % (Android's safe zone is the middle 66 %).
  const s = (size * 0.6) / 64;
  const o = (size - 64 * s) / 2;
  const back = bg ? `<rect width="${size}" height="${size}" fill="url(#g)"/>` : "";
  const defs = bg ? `<defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#7a69ec"/><stop offset="1" stop-color="#5643cf"/></linearGradient></defs>` : "";
  const dx = (32 - centroMarca.x) * s;
  const dy = (32 - centroMarca.y) * s;
  return svg(size, size, `${defs}${back}<g transform="translate(${o + dx} ${o + dy}) scale(${s})">${MARKS[key](onAccent)}</g>`);
}

const out = join(here);
mkdirSync(join(out, "options"), { recursive: true });
mkdirSync(join(out, "icons"), { recursive: true });

for (const key of Object.keys(MARKS)) {
  writeFileSync(join(out, "options", `mark-${key}.svg`), svg(64, 64, MARKS[key](onLight)));
  writeFileSync(join(out, "options", `mark-${key}-dark.svg`), svg(64, 64, MARKS[key](onDark)));
  writeFileSync(join(out, "options", `logo-${key}.svg`), logo(key, onLight, COLOR.ink));
  writeFileSync(join(out, "options", `icon-${key}.svg`), appIcon(key));
}

// ---------- The chosen mark: A ----------
const K = process.env.MARK || "a";
writeFileSync(join(out, "aicfes-mark.svg"), svg(64, 64, MARKS[K](onLight)));
writeFileSync(join(out, "aicfes-mark-white.svg"), svg(64, 64, MARKS[K](onDark)));
writeFileSync(join(out, "aicfes-logo.svg"), logo(K, onLight, COLOR.ink));
writeFileSync(join(out, "aicfes-logo-white.svg"), logo(K, onDark, COLOR.white));
// The favicon follows the browser's theme, so the dark bar does not vanish on a dark tab.
writeFileSync(
  join(out, "favicon.svg"),
  svg(64, 64, `<style>.l{stroke:${COLOR.acento};fill:${COLOR.acento}}.b{stroke:${COLOR.ink};fill:${COLOR.ink}}@media (prefers-color-scheme: dark){.l{stroke:#b3a8ff;fill:#b3a8ff}.b{stroke:#fff;fill:#fff}}</style>${MARKS[K]({ legs: COLOR.acento, bar: COLOR.ink, dot: COLOR.luz, hole: COLOR.white }).replace(/stroke="#6a57e0"/g, 'class="l"').replace(/fill="#6a57e0"/g, 'class="l"').replace(/stroke="#1a1a24"/g, 'class="b"').replace(/fill="#1a1a24"/g, 'class="b"')}`),
);
// App icons, named like movil/assets.
writeFileSync(join(out, "icons", "icon.svg"), appIcon(K));
writeFileSync(join(out, "icons", "android-icon-foreground.svg"), appIcon(K, 1024, false));
writeFileSync(join(out, "icons", "android-icon-background.svg"), svg(1024, 1024, `<defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#7a69ec"/><stop offset="1" stop-color="#5643cf"/></linearGradient></defs><rect width="1024" height="1024" fill="url(#g)"/>`));
{
  const s = (1024 * 0.6) / 64;
  const o = (1024 - 64 * s) / 2;
  /* Same centring as appIcon: a themed icon is masked round too. */
  const mx = o + (32 - centroMarca.x) * s;
  const my = o + (32 - centroMarca.y) * s;
  writeFileSync(join(out, "icons", "android-icon-monochrome.svg"), svg(1024, 1024, `<g transform="translate(${mx} ${my}) scale(${s})">${MARKS[K](mono("#ffffff"))}</g>`));
  const n = 96;
  const sn = (n * 0.8) / 64;
  const on = (n - 64 * sn) / 2;
  writeFileSync(join(out, "icons", "notification-icon.svg"), svg(n, n, `<g transform="translate(${on} ${on}) scale(${sn})">${MARKS[K](mono("#ffffff"))}</g>`));
  const sp = (1024 * 0.42) / 64;
  const op = (1024 - 64 * sp) / 2;
  writeFileSync(join(out, "icons", "splash-icon.svg"), svg(1024, 1024, `<g transform="translate(${op} ${op}) scale(${sp})">${MARKS[K](onLight)}</g>`));
}
writeFileSync(join(out, "icons", "favicon.svg"), appIcon(K, 192));
console.log("brand files written to", out);
