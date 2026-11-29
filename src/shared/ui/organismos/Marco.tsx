import type { ReactNode } from 'react';
import { useLocation } from 'react-router-dom';
import { BarraInferior, RielLateral } from './Navegacion';
import { hayNavegacion } from './destinos';

/**
 * The frame every signed-in page sits in.
 *
 * Three things it fixes about the layout it replaces:
 *
 * **One reading column, capped.** Content ran the full width of the
 * window, so a question on a 27-inch monitor was a single line of
 * text 1600px wide. `max-w-lectura` is 560px — `control.anchoMaximo`
 * in the token file — and the wide pages opt out with `ancho`.
 *
 * **Room for the bottom bar, at every width the bar exists.** A fixed
 * bar covers whatever the page ends with. The padding has to lift at
 * exactly the width the bar disappears — `lg`, 1024px — and not
 * before.
 *
 * It did lift before, and a browser caught it: `md:py-7` set
 * `padding-bottom` back to 28px from 768px up, while the bar stayed
 * until 1024px. In that 256px band the bar measured 52px against 28px
 * of padding, so a tablet lost the last 24px of every page. Tailwind
 * resolves by breakpoint specificity, not by the order the classes
 * are written, so `pb-20 lg:pb-7` after `md:py-7` never stood a
 * chance. The vertical padding is spelled out per axis now.
 *
 * **The task screens get no frame at all.** An answering screen is
 * one task; navigation on it is an invitation to abandon a session
 * halfway. `hayNavegacion` owns that decision so it is made once.
 */

export function Marco({
  children,
  ancho = false,
  pieDelRiel,
  enTarea = false,
}: {
  children: ReactNode;
  /** For a page that is a grid, not a column: a dashboard, results. */
  ancho?: boolean;
  /** The level/streak panel at the bottom of the rail. */
  pieDelRiel?: ReactNode;
  /**
   * Hides the navigation for a task that lives inside a route that
   * normally has it — a review session, for instance.
   *
   * `hayNavegacion` decides by route, which covers the screens that
   * ARE a route. A review is reached by state: the same `/repaso`
   * URL shows a chooser and then one question at a time. Without
   * this the bar sits under an answering screen, which is an
   * invitation to abandon it halfway.
   */
  enTarea?: boolean;
}) {
  const { pathname } = useLocation();
  const conNavegacion = hayNavegacion(pathname) && !enTarea;

  return (
    /* `lg:pl-[248px]` is the rail's width, and the two have to stay
       equal: the rail is `fixed`, so nothing reserves that space
       automatically. A test pins the pair. */
    <div className={`min-h-screen bg-fondo ${conNavegacion ? 'lg:pl-[248px]' : ''}`}>
      {conNavegacion ? <RielLateral pie={pieDelRiel} /> : null}

      <div className="flex min-h-screen flex-col">
        <main
          id="contenido"
          className={[
            /* `pt-*` and `pb-*` separately, never `py-*`: a `py` at
               any breakpoint overwrites the bottom padding the bar
               needs, which is exactly the bug a browser found here. */
            'flex-1 px-4 pt-5 md:px-6 md:pt-7',
            /* The bar is fixed and covers the end of the page. It
               exists below `lg`, so the clearance ends at `lg` too —
               the same breakpoint, or there is a band where the bar
               covers content. */
            conNavegacion ? 'pb-20 lg:pb-7' : 'pb-5 md:pb-7',
            /* One reading column, capped, centred in the content
               area rather than in the window.

               Content ran the full width before, so a question on a
               27-inch monitor was one line of text 1600px wide.
               560px is `control.anchoMaximo`, the app's own cap.

               Centring on the content and not on the window is
               deliberate, and measured: `mx-auto` here puts the
               column's centre at 844px against a window centre of
               720px. The rail is permanent furniture on a desktop,
               so the reader's space is what is left of the window,
               and the text belongs in the middle of that. Dragging
               it back to the window centre is what slid the column
               under the rail on an earlier attempt.

               `ancho` is the opt-out for a page that is a grid
               rather than a column. */
            ancho ? 'mx-auto w-full max-w-[1100px]' : 'mx-auto w-full max-w-lectura',
          ].join(' ')}
        >
          {children}
        </main>
      </div>

      {conNavegacion ? <BarraInferior /> : null}
    </div>
  );
}
