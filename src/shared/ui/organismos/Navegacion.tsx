import { Link, useLocation } from 'react-router-dom';
import { DESTINOS, ICONOS, activo, hayNavegacion, type Destino } from './destinos';
/* The mark lives in `components/brand` because a token guard pins
   its hexes there by path. `components/ui` — shadcn — is what the
   layering rule forbids here, and this is not that. */
import { LogoMark } from '@/components/brand/Logo';

/**
 * The places the app goes, and the one list that says so.
 *
 * Bottom bar on a phone, side rail from `lg`. One list, two shapes:
 * when the destinations lived in two hand-written blocks they drifted
 * — the sidebar carried a section called «IA y recursos» that was
 * permanently empty, and the mobile strip scrolled horizontally so
 * the fourth destination was off-screen until you dragged it.
 *
 * The app's bar is the reference: the destinations are on screen at
 * all times, so the learner never has to remember what exists. A
 * drawer hides navigation behind a tap and a gesture, which is
 * defensible on a dense dashboard and wrong here.
 *
 * Five is the ceiling, not a target. A sixth would shrink every label
 * below legible on a phone; anything that is not one of these is a
 * setting and belongs inside «Yo».
 */

function Icono({ nombre, activa }: { nombre: keyof typeof ICONOS; activa: boolean }) {
  return (
    <svg width={21} height={21} viewBox="0 0 24 24" aria-hidden="true" className="shrink-0">
      <path
        d={ICONOS[nombre]}
        stroke="currentColor"
        strokeWidth={1.9}
        strokeLinecap="round"
        strokeLinejoin="round"
        fill="none"
        className={activa ? 'text-acento-texto' : 'text-texto-apagado'}
      />
    </svg>
  );
}

/**
 * The bottom bar. Phones only.
 *
 * Fixed to the bottom edge, where thumbs are. `pb-[env(safe-area…)]`
 * keeps it clear of the iPhone home indicator — without it the labels
 * sit under the gesture bar and the last row of any page is
 * unreachable.
 */
export function BarraInferior() {
  const { pathname } = useLocation();
  if (!hayNavegacion(pathname)) return null;

  return (
    <nav
      aria-label="Secciones"
      className="fixed inset-x-0 bottom-0 z-40 border-t border-linea bg-capa pb-[env(safe-area-inset-bottom)] lg:hidden"
    >
      <ul className="flex">
        {DESTINOS.map((d) => {
          const activa = activo(d, pathname);
          return (
            <li key={d.ruta} className="flex-1">
              <Link
                to={d.ruta}
                aria-current={activa ? 'page' : undefined}
                /* 44px minimum even though the glyph is 21: this row
                   is at the bottom edge, where taps are least
                   accurate. `flex-1` so they share the width evenly. */
                className={`flex min-h-control flex-col items-center justify-center gap-[3px] py-1.5 outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-foco ${
                  activa ? 'text-acento-texto' : 'text-texto-apagado'
                }`}
              >
                <Icono nombre={d.icono} activa={activa} />
                <span className="text-[10px] font-semibold">{d.nombre}</span>
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}

/**
 * The side rail. From `lg` up.
 *
 * Same five destinations in the same order, as rows instead of a row.
 * A desktop has the width for labels beside the glyphs, which is the
 * only thing that changes.
 */
export function RielLateral({ pie }: { pie?: React.ReactNode }) {
  const { pathname } = useLocation();
  if (!hayNavegacion(pathname)) return null;

  return (
    /* Out of the flow, with its own scroll.

       Two shapes failed here first, and a screenshot caught both. As
       a flex child it could not be `sticky`, because a flex child
       stretches to the row's height — the element became as tall as
       the page and the white surface simply stopped at the fold,
       leaving a bare strip below it. Compensating the content with a
       negative margin then slid the reading column UNDER the rail.

       `fixed` ends both: the rail owns a 248px strip of the window,
       `Marco` pads the content by exactly that, and the column
       centres in the window because the window is what it sits in.
       `h-dvh` with `overflow-y-auto` keeps the sign-out button
       reachable when the level panel makes the rail taller than the
       viewport — measured at 1092px against 800px. */
    <aside className="fixed inset-y-0 left-0 z-30 hidden w-[248px] flex-col overflow-y-auto border-r border-linea bg-capa lg:flex">
      <div className="px-5 py-6">
        {/* The mark, not just the word.

            The rail said «AICFES» in text while the landing opened
            with the drawn mark, so the two halves of one product
            did not look related. The symbol is the A whose crossbar
            is a lifted toll barrier — the whole idea of the app in
            one glyph — and it was already drawn and already in the
            repo, used by the landing and by the app icon.

            Word kept beside it: somebody who lands straight on
            `/dashboard` from a link has nowhere else to read the
            product's name. */}
        <Link
          to="/dashboard"
          className="inline-flex min-h-control items-center gap-2.5 rounded-medio px-1 outline-none focus-visible:ring-2 focus-visible:ring-foco"
        >
          <LogoMark className="h-7 w-7 shrink-0" />
          <span className="font-marca text-[21px] font-extrabold tracking-[-0.02em] text-texto">
            AICFES
          </span>
        </Link>
        <p className="mt-0.5 text-[13px] text-texto-apagado">Preparación Saber 11</p>
      </div>

      <nav aria-label="Secciones" className="flex-1 px-3">
        <ul className="space-y-1">
          {DESTINOS.map((d) => {
            const activa = activo(d, pathname);
            return (
              <li key={d.ruta}>
                <Link
                  to={d.ruta}
                  aria-current={activa ? 'page' : undefined}
                  className={`flex min-h-control items-center gap-3 rounded-medio px-3 text-[15px] font-medium outline-none transition-colors focus-visible:ring-2 focus-visible:ring-foco ${
                    activa
                      ? 'bg-acento-suave text-acento-texto'
                      : 'text-texto-apagado hover:bg-capa-alta hover:text-texto'
                  }`}
                >
                  <Icono nombre={d.icono} activa={activa} />
                  {d.nombre}
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>

      {/* `mt-auto` and not a spacer: the footer sits at the bottom of
          the rail however short the destination list is. Without it
          the rail ended at the fifth row with roughly 350px of empty
          white below, which is what a screenshot showed.

          `pie` is optional and almost always present — the frame
          passes it. It stays optional so a rail can be rendered
          without a session, which is what the tests do. */}
      {pie ? <div className="mt-auto border-t border-linea px-3 py-3">{pie}</div> : null}
    </aside>
  );
}
