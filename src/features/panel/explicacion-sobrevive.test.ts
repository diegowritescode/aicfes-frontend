import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import path from 'node:path';

/**
 * The explanation has to survive the answer.
 *
 * Ported from the app, where this shipped: answering invalidates
 * `error-del-dia`, the server then answers null, and a screen that
 * read the live value on every render unmounted the card the instant
 * the learner picked an option. The explanation went with it,
 * replaced by «ya la respondiste». They answered and never found out
 * why they were wrong — which is the only reason the question of the
 * day exists.
 *
 * A source-reading guard, which is the weaker kind. It exists because
 * the drift it catches IS a shape: reading `pregunta` where the
 * frozen copy should be read.
 */

const RAIZ = path.resolve(new URL('../..', import.meta.url).pathname);
const leer = (p: string) => readFileSync(path.join(RAIZ, p), 'utf-8');

/** The code, without the prose around it.

    Six guards in this repo have now matched a word inside their own
    explaining comment — this one flagged `generacion-especializada`
    in the sentence saying why that link was removed. A check that
    reads documentation is not reading behaviour. */
const soloCodigo = (fuente: string) =>
  fuente.replace(/\/\*[\s\S]*?\*\//g, '').replace(/^\s*\/\/.*$/gm, '');

describe('la pregunta del día se congela al llegar', () => {
  const fuente = () => leer('features/panel/components/ErrorDelDiaConectado.tsx');

  it('guarda la primera respondible que recibe', () => {
    expect(soloCodigo(fuente())).toMatch(/if \(!congelada && esRespondible\(pregunta\)\)/);
  });

  it('la decisión vive en un módulo que se puede ejecutar', () => {
    /* These two checks used to pin the spelling of an expression
       inside this component — `const mostrada = congelada ??
       pregunta` — and both broke on a refactor that preserved the
       behaviour exactly. Worse, they passed while the bug was live,
       because the freeze here WAS correct and the screen around it
       read the query a second time.

       So the shape they pin now is the one that matters: the
       decision is somewhere a test can run it, and
       `model/pregunta-mostrada.test.ts` runs it. */
    const codigo = soloCodigo(fuente());
    expect(codigo).toMatch(/decidirMostrada\(/);
    expect(codigo).toMatch(/from '\.\.\/model\/pregunta-mostrada'/);
  });

  it('responde contra la pregunta que decidió mostrar', () => {
    /* Sending the live value would post an answer for a question
       that is already null. */
    expect(soloCodigo(fuente())).toMatch(/pregunta: decision\.pregunta/);
  });

  it('la pantalla no consulta por su cuenta', () => {
    /* The bug a browser found: `PreguntaDelDia` called
       `useErrorDelDia` to decide what to render, which undid the
       freeze below it. One owner of the query, one freeze. */
    const pagina = soloCodigo(leer('pages/PreguntaDelDia.tsx'));
    expect(pagina).not.toMatch(/useErrorDelDia/);
    expect(pagina).toMatch(/<ErrorDelDiaConectado/);
  });
});

describe('la tarjeta se puede responder', () => {
  const tarjeta = () => leer('components/dashboard/TarjetaErrorDelDia.tsx');

  it('tiene opciones, no un enlace a otra pregunta', () => {
    /* The version this replaced showed the question and sent the
       learner to `/generacion-especializada` to answer a DIFFERENT
       one, generated fresh. The endpoint now sends `opciones` and
       `respuesta_correcta` precisely so that stops. */
    const fuente = soloCodigo(tarjeta());
    expect(fuente).toMatch(/role="radiogroup"/);
    expect(fuente).not.toMatch(/generacion-especializada/);
  });

  it('el clic es la respuesta, como en todas', () => {
    const fuente = soloCodigo(tarjeta());
    expect(fuente).not.toMatch(/'Responder'/);
    expect(fuente).toMatch(/if \(elegida !== null/);
  });

  it('no tutea y usted a la vez', () => {
    /* The app found «usted» two taps from screens that use «tú».
       A formal register beside an informal one is a defect, not a
       preference. */
    const fuente = soloCodigo(tarjeta());
    expect(fuente).not.toMatch(/\bSu pregunta\b/);
    expect(fuente).not.toMatch(/\ble traemos\b/);
  });
});
