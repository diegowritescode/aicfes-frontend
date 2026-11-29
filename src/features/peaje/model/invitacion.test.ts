import { readFileSync } from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { soloCodigo } from '@/shared/arquitectura/leer-fuente';
import {
  DESCARGA_APK,
  LO_QUE_HACE,
  POR_QUE_NO_AQUI,
  SOLO_ANDROID,
} from './invitacion';

/**
 * The invitation, and the two ways it can lie.
 *
 * This page is the only place the product explains its central
 * feature to somebody who has not installed anything, so what it
 * claims matters more than how it looks:
 *
 *  - **A download that is not there.** Measured: the APKs used to
 *    live in a private repo, where `/releases/latest` answers 404
 *    to every learner, and `aicfes-frontend` has no releases yet.
 *    Either way the button lands on nothing, and a learner who
 *    clicks «Descargar» and finds an empty page concludes the app
 *    does not exist.
 *
 *  - **A promise a browser cannot keep.** The page must not read
 *    as «próximamente en la web». A browser sees its own tab; it
 *    cannot know Instagram is open. Saying so is the whole point
 *    of the page.
 */

const RAIZ = path.resolve(new URL('../../..', import.meta.url).pathname);
const fuente = soloCodigo(readFileSync(path.join(RAIZ, 'pages/Peaje.tsx'), 'utf-8'));
/* The import block names every constant, so counting mentions over
   the whole file counts the import too — which made two assertions
   here pass for the wrong reason and one fail for no reason. The
   body is what renders. */
const pagina = fuente.slice(fuente.indexOf('export default'));

describe('el enlace de descarga', () => {
  it('apunta a un repositorio público', () => {
    /* `LanguageLock` is private: a release link into it answers
       404 to anybody who is not Diego. Verified with curl, which
       is how it was found. */
    expect(DESCARGA_APK).not.toContain('LanguageLock');
    expect(DESCARGA_APK).toContain('aicfes-frontend');
  });

  it('no fija una versión', () => {
    /* A page that names v25 is a page somebody has to remember to
       edit, and the one nobody edits serves an old build
       forever. */
    expect(DESCARGA_APK).toContain('/releases/latest');
    expect(DESCARGA_APK).not.toMatch(/\/tag\/|\/download\/v/);
  });

  it('es una URL absoluta y con https', () => {
    expect(() => new URL(DESCARGA_APK)).not.toThrow();
    expect(new URL(DESCARGA_APK).protocol).toBe('https:');
  });
});

describe('no se ofrece lo que no existe', () => {
  it('el botón de descarga vive dentro del condicional, siempre', () => {
    /* The assertion that matters, and it must hold whatever
       `HAY_APK` says today.

       An earlier version opened with `if (HAY_APK) return;`, which
       made the whole check evaporate the moment the flag was
       turned on — exactly when a stray download button would do
       damage. A test that only runs in the state nobody is in is
       not a test. */
    const botones = pagina.match(/<Boton[^>]*a=\{DESCARGA_APK\}/g) ?? [];
    expect(botones, 'la página ya no ofrece la descarga en ninguna rama').toHaveLength(1);

    /* And it sits after the flag is read, so it cannot render
       while there is nothing to download. */
    const antesDelCondicional = pagina.slice(0, pagina.indexOf('HAY_APK'));
    expect(
      antesDelCondicional,
      'hay un botón de descarga fuera del condicional: se mostraría aunque no haya APK',
    ).not.toContain('DESCARGA_APK');
  });

  it('las dos ramas existen: con APK y sin APK', () => {
    /* Whichever way the flag points, the other branch has to be
       there — otherwise flipping it back leaves a page with a hole
       where the download used to be. */
    expect(pagina, 'falta la rama con descarga').toContain('Descargar para Android');
    expect(pagina, 'falta la rama sin descarga').toContain('Todavía no está para descargar');
  });

  it('la página lee la bandera en vez de decidir por su cuenta', () => {
    expect(pagina).toContain('HAY_APK');
  });

  it('dice que todavía no está, en vez de callarlo', () => {
    /* Silence where a download should be reads as a broken page. */
    expect(pagina).toContain('Todavía no está para descargar');
  });
});

describe('lo que la página promete', () => {
  it('explica que un navegador no puede hacerlo', () => {
    /* Not «próximamente en la web»: that is a learner waiting for
       something that is not coming. */
    expect(POR_QUE_NO_AQUI.detalle).toMatch(/navegador/i);
    expect(POR_QUE_NO_AQUI.detalle).toMatch(/Android/);
  });

  it('dice qué sí funciona aquí, para no leerse como una disculpa', () => {
    /* The learner who cannot install the app has not lost the
       product: training, mock exams, duels and review all work. */
    expect(POR_QUE_NO_AQUI.loQueSiHay).toMatch(/simulacros|duelos|repasar/i);
  });

  it('avisa que es solo Android antes de la descarga', () => {
    expect(SOLO_ANDROID).toMatch(/Android/);
    expect(SOLO_ANDROID).toMatch(/iPhone|iOS/);
    /* And the page shows it in both branches, so an iPhone user is
       not told to download on the way to finding out they
       cannot. */
    expect(pagina.match(/SOLO_ANDROID/g)?.length).toBe(2);
  });

  it('las tres promesas no prometen acertar, solo responder', () => {
    /* `model/peaje.ts`: answering is enough, and requiring
       correctness would be the wrong product. A page that said
       «acierta cinco» would describe an app that does not exist. */
    const todo = LO_QUE_HACE.map((p) => `${p.titulo} ${p.detalle}`).join(' ');
    expect(todo).toMatch(/responderlas|responder/i);
    expect(todo).toMatch(/no con acertarlas|basta con responder/i);
  });

  it('los quince minutos se explican como de uso, no de reloj', () => {
    /* Verified in the native module's own source and repeated
       here: the budget pauses when the app leaves the foreground.
       A learner who closes Instagram after three minutes and
       finds twelve left would otherwise think it is broken. */
    const minutos = LO_QUE_HACE.find((p) => /quince|15/i.test(p.titulo));
    expect(minutos, 'falta la promesa de los quince minutos').toBeTruthy();
    expect(minutos!.detalle).toMatch(/no de reloj|uso/i);
  });
});
