import { createContext, useContext, type ReactNode } from 'react';
import { useLocation } from 'react-router-dom';
import { BarraInferior, RielLateral } from './Navegacion';
import { hayNavegacion } from './destinos';

/**
 * The frame every signed-in page sits in.
 *
 * **One reading column, capped, and the page says which cap.** A
 * page is either something you read and answer, or something you
 * list and compare, and those want different widths. `forma` is how
 * a page says which it is. There is no list of routes here any more.
 *
 * What that replaced, and why: this file carried
 * `['/dashboard', '/results']` and widened exactly those, while
 * `/duelos` and `/jugar` reached the same width by calling `Marco`
 * directly with `ancho`. Three mechanisms, none of them readable
 * from the page itself. Measured at 1440px, walking the rail top to
 * bottom gave 1100 → 560 → 1100 → 560 → 560 — and a jump between
 * neighbours is what reads as a page being crooked. It is not
 * off-centre: every route measured 0px of deviation from the centre
 * of the content area. It is the width that lurches.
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

/**
 * What a page is for, which is what decides how wide it may grow.
 *
 * `lectura` — text somebody reads or answers: a question, a form, an
 * explanation. `rejilla` — a page that lists or compares: a
 * dashboard, the duel list, achievements.
 *
 * Every page states one. The default is `lectura` because that is
 * the safe answer: a list in a narrow column is awkward, a paragraph
 * in a wide one is unreadable, and only one of those two gets worse
 * the bigger the monitor.
 */
export type FormaDePagina = 'lectura' | 'rejilla';

/**
 * What goes at the bottom of the rail, provided once for the whole
 * app.
 *
 * It is a context and not a prop because of who may import what: the
 * footer needs the signed-in learner's profile, which lives in a
 * feature, and a design-system organism may not reach into one —
 * `sistema-de-diseno.test.ts` fails the build on that import.
 *
 * Passing it per page was the shape before, and it is why ten of the
 * twelve signed-in pages had no footer at all: only the two that went
 * through `Layout` passed one, and the rest ended the rail at the
 * fifth destination with about 350px of empty white below it.
 */
const PieDelRielContexto = createContext<ReactNode>(null);

export function ProveedorDePieDelRiel({
  pie,
  children,
}: {
  pie: ReactNode;
  children: ReactNode;
}) {
  return <PieDelRielContexto.Provider value={pie}>{children}</PieDelRielContexto.Provider>;
}

const ANCHO: Record<FormaDePagina, string> = {
  lectura: 'max-w-pagina-lectura',
  rejilla: 'max-w-pagina-rejilla',
};

export function Marco({
  children,
  forma = 'lectura',
  pieDelRiel,
  enTarea = false,
}: {
  children: ReactNode;
  /** What the page is for. See `FormaDePagina`. */
  forma?: FormaDePagina;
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
  /* The prop still wins where one is passed, so a page can override
     it; the context is what makes the footer universal. */
  const pieDelContexto = useContext(PieDelRielContexto);
  const pie = pieDelRiel ?? pieDelContexto;

  return (
    /* `lg:pl-riel` is the rail's width, and the two have to stay
       equal: the rail is `fixed`, so nothing reserves that space
       automatically. Both read `riel.ancho`, and a test pins it. */
    <div className={`min-h-screen bg-fondo ${conNavegacion ? 'lg:pl-riel' : ''}`}>
      {conNavegacion ? <RielLateral pie={pie} /> : null}

      <div className="flex min-h-screen flex-col">
        <main
          id="contenido"
          className={[
            /* `pt-*` and `pb-*` separately, never `py-*`: a `py` at
               any breakpoint overwrites the bottom padding the bar
               needs, which is exactly the bug a browser found here. */
            'flex-1 px-4 pt-5 md:px-6 md:pt-7 lg:px-8',
            /* The bar is fixed and covers the end of the page. It
               exists below `lg`, so the clearance ends at `lg` too —
               the same breakpoint, or there is a band where the bar
               covers content. */
            conNavegacion ? 'pb-20 lg:pb-7' : 'pb-5 md:pb-7',
            /* Centred in the content area rather than in the window.
               Measured: `mx-auto` here puts a 720px column's centre
               at 844px against a window centre of 720px. The rail is
               permanent furniture on a desktop, so the reader's
               space is what is left of the window, and the text
               belongs in the middle of that. Dragging it back to the
               window centre is what slid the column under the rail
               on an earlier attempt. */
            'mx-auto w-full',
            ANCHO[forma],
          ].join(' ')}
        >
          {children}
        </main>
      </div>

      {conNavegacion ? <BarraInferior /> : null}
    </div>
  );
}
