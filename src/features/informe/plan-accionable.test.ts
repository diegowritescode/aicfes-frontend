import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { soloCodigo } from '@/shared/arquitectura/leer-fuente';

/**
 * The plan has to be startable, not just readable.
 *
 * What broke here was never visible in a rendered card. The plan
 * carried the right topic, the button looked right, and the topic
 * was dropped on the way to the server — first because the link
 * only sent `area`, and underneath that because
 * `ItemBankService.draw` filtered on area and difficulty and
 * answers before the generator. Both layers typechecked. A learner
 * tapping «practicar ángulos» got mixed Matemáticas and nothing
 * anywhere said so.
 *
 * The web had the same hole from the other end, found while
 * porting: `/contrarreloj` read no URL parameters at all, so
 * linking the plan there would have opened an empty chooser.
 *
 * **Most of what the app's version of this file asserted now runs
 * instead.** `model/ronda-del-plan.test.ts` executes the decision —
 * what the URL asks for, what goes into the request — which is
 * strictly better than matching a regex against it. What stays
 * here is the part that is only a shape: the link one component
 * writes, and the guard against a round being started twice.
 */

const RAIZ = join(__dirname, '../..');
const leer = (ruta: string) => soloCodigo(readFileSync(join(RAIZ, ruta), 'utf8'));

describe('el botón del plan lleva el tema, no solo el área', () => {
  const tarjeta = leer('features/informe/components/TarjetaInforme.tsx');

  it('manda el tema en la URL', () => {
    expect(tarjeta).toMatch(/tema=\$\{encodeURIComponent\(accion\.tema\)\}/);
  });

  it('también manda el área, porque el banco filtra por las dos', () => {
    /* Topic alone would match rows in another area with the same
       tag name, and the weakness was recorded against the pair. */
    expect(tarjeta).toMatch(/area=\$\{accion\.area\}/);
  });

  it('codifica el tema para la URL', () => {
    /* Topics contain spaces and accents («descomposición en
       factores»). Pasted raw into a query string they arrive
       truncated or broken, which looks like an empty bank rather
       than a bad link. */
    expect(tarjeta).toContain('encodeURIComponent(accion.tema)');
  });

  it('no apunta a las pantallas de generación, que no saben de temas', () => {
    /* Those read an `area` param and nothing else. Sending a topic
       there is a parameter the screen silently drops — the
       original bug with a new address. */
    expect(tarjeta).not.toMatch(/\/generacion[a-z-]*\?[^`"']*tema/);
  });
});

describe('contrarreloj arranca con lo que le pide la URL', () => {
  const pantalla = leer('pages/TimeTrial.tsx');

  it('lee los parámetros de la URL', () => {
    /* The web's own version of the bug: before this the screen
       read none, so the plan's link opened the generic chooser. */
    expect(pantalla).toContain('useSearchParams');
    expect(pantalla).toContain('rondaPedida');
  });

  it('arranca una sola vez por llegada', () => {
    /* Each round is generated and paid for. A re-render during the
       request would fire a second one, and the ref is what
       prevents it — a state flag is false on the first tick. */
    expect(pantalla).toContain('yaArranco');
  });

  it('decide con el modelo, no con su propia lectura de la URL', () => {
    /* `rondaPedida` is tested by running it. A screen that parsed
       the query string itself would put that decision back
       somewhere nothing can exercise. */
    expect(pantalla).not.toMatch(/parametros\.get\(/);
  });
});
