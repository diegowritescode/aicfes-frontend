import { useState } from 'react';
import { Texto } from '../atomos/Texto';

/**
 * The question's stimulus, born collapsed.
 *
 * ICFES items are not one-liners: the backend accepts up to 1200
 * characters of `contexto`, and a Lectura Crítica passage uses most
 * of them. Printed in full, the question and the four options end up
 * below the fold and the learner scrolls blind through a wall of
 * text before finding out what is being asked.
 *
 * So it opens at about six lines — enough to tell what the text is
 * about — and expanding is one deliberate click. The fade at the
 * bottom is what says «there is more»; a hard cut reads as a
 * rendering bug.
 *
 * The stimulus sits on `capa-alta`, a different surface from the
 * question itself. That boundary tells the eye where the reading
 * material ends and the task begins.
 *
 * Taller when there is room. The app clips at 132px because a phone
 * has no more to give; a desktop column can show twice that and save
 * the click entirely on most items.
 */

/** How many characters are worth collapsing. Below this the fade and
    the extra click cost more than the lines they save. */
const UMBRAL = 320;

export function Contexto({ children }: { children: string }) {
  const largo = children.length > UMBRAL;
  const [abierto, setAbierto] = useState(!largo);

  /* Paragraphs come through as blank-line-separated text, the way the
     backend stores them. Rendering them as one block loses the
     structure a reading-comprehension item depends on. */
  const parrafos = children.split(/\n\s*\n/).filter((p) => p.trim().length > 0);

  return (
    <div>
      <div className="relative">
        <div
          className={`overflow-hidden rounded-[14px] bg-capa-alta px-[15px] py-[13px] ${
            abierto ? '' : 'max-h-[132px] md:max-h-[260px]'
          }`}
        >
          {parrafos.map((p, i) => (
            <Texto key={i} estilo="cuerpo" className={i > 0 ? 'mt-2.5' : ''}>
              {p.trim()}
            </Texto>
          ))}
        </div>
        {largo && !abierto ? (
          /* The fade, over the clip. `to-capa-alta` and not a white
             gradient: the surface underneath is tinted, and fading to
             white leaves a pale band that reads as a seam. */
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 bottom-0 h-12 rounded-b-[14px] bg-gradient-to-b from-transparent to-capa-alta"
          />
        ) : null}
      </div>

      {largo ? (
        <button
          type="button"
          onClick={() => setAbierto((v) => !v)}
          className="mt-2 min-h-control rounded-medio px-1 text-[13px] font-semibold text-acento-texto outline-none hover:underline focus-visible:ring-2 focus-visible:ring-foco focus-visible:ring-offset-2 focus-visible:ring-offset-fondo"
        >
          {abierto ? 'Mostrar menos' : 'Leer todo el texto'}
        </button>
      ) : null}
    </div>
  );
}
