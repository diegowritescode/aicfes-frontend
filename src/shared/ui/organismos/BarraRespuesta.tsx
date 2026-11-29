import type { ReactNode } from 'react';

/**
 * The bar that holds the answer button, below the question.
 *
 * It exists because of where the button lands otherwise. With a long
 * stimulus and four options, «Siguiente» sits past the fold, and a
 * button nobody scrolls to is a button that does not exist.
 *
 * Ported from `movil/src/shared/ui/BarraRespuesta.tsx`, with the one
 * difference the web forces: on a phone the app pins this to the
 * bottom of the screen, which works because a native screen does not
 * scroll as a whole. In a browser a bar fixed to the viewport
 * competes with the bottom navigation and with the browser's own
 * chrome, so this is `sticky` within the page instead. It reaches
 * the bottom of the viewport, stops there, and the content keeps
 * scrolling behind it.
 *
 * `sticky` and not `fixed` for a second reason already learned in
 * this repo: a `fixed` element is measured against the viewport, so
 * a full-page screenshot shows it floating in the middle of the
 * page and every measurement of it is a lie.
 */
export function BarraRespuesta({ children }: { children: ReactNode }) {
  return (
    <div
      /* `-mx-4` to bleed past `Marco`'s gutter, so the backdrop
         reaches the edges rather than leaving two stripes of page
         beside it. The padding puts the gutter back inside. */
      /* `bg-fondo` solid, as the app has it. A first version wrote
         `bg-fondo/95` with a blur behind it and
         `disciplina-de-tokens.test.ts` failed the build, correctly:
         an opacity suffix throws away the measurement that chose the
         token, and a translucent bar over scrolling text is harder
         to read than an opaque one. */
      className="sticky bottom-0 z-20 -mx-4 mt-2 flex items-center gap-2 border-t border-linea bg-fondo px-4 py-3 md:-mx-6 md:px-6"
    >
      {children}
    </div>
  );
}
