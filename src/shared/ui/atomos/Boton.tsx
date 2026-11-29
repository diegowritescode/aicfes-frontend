import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';

/**
 * The one button.
 *
 * `principal` appears once per screen — it is the reason the screen
 * exists. A second one beside it makes neither of them the answer.
 * The old dashboard offered six competing calls to action and a
 * learner could not tell which one to press.
 *
 * `ganado` is green and only for what the learner already earned:
 * claiming minutes, taking a streak. Never for moving forward, or
 * the colour stops meaning anything.
 *
 * Flat, with no pressed-in bottom edge — the same decision the app
 * made after trying it.
 *
 * `a` makes it a router `Link` instead of a `button`. Same look,
 * right element: a navigation dressed as a button cannot be opened
 * in a new tab, and middle-click is how people use the web.
 */

type Variante = 'principal' | 'ganado' | 'contorno' | 'plano';

/* `compacto` is for a button that sits INSIDE a row it does not own.
   40px tall, below the 44 floor on purpose: the whole row is the
   target in those layouts. It is never the screen's primary action. */
type Tamano = 'normal' | 'compacto';

const ALTO: Record<Tamano, string> = {
  normal: 'min-h-boton px-6 text-[16px]',
  compacto: 'min-h-[40px] px-[18px] text-[14px]',
};

const FONDO: Record<Variante, string> = {
  principal: 'bg-acento hover:brightness-[1.06]',
  ganado: 'bg-ganado hover:brightness-[1.06]',
  contorno: 'bg-capa border-[1.5px] border-borde-control hover:bg-capa-alta',
  plano: 'bg-transparent hover:bg-capa-alta',
};

const TEXTO: Record<Variante, string> = {
  principal: 'text-sobre-acento',
  ganado: 'text-sobre-ganado',
  contorno: 'text-acento-texto',
  plano: 'text-texto-apagado',
};

/* A disabled button still has to be a visible button.

   `capa-alta` against `capa` measures 1,04:1. The app shipped a
   sign-in screen where the button the learner had to find was
   effectively not on the page until both fields were filled; they
   reported it after it shipped. The fill cannot carry this on its
   own — it is deliberately quiet — so the shape does.

   `borde-control` and not `linea`: `linea` measures 1,10:1 against
   `capa-alta` and would be exactly as invisible as the fill it is
   rescuing. `borde-control` measures 3,2:1. */
const INACTIVO = 'bg-capa-alta border-[1.5px] border-borde-control text-texto-apagado';

/* Focus is visible, always.

   This is the one place the web needs more than the app did: a
   keyboard user has to see where they are, and the browser's default
   outline disappears against a tinted card. `foco` is the accent, and
   the offset keeps it off the button's own edge. */
const FOCO =
  'outline-none focus-visible:ring-2 focus-visible:ring-foco focus-visible:ring-offset-2 focus-visible:ring-offset-fondo';

function clases({
  variante,
  tamano,
  inactivo,
  ancho,
}: {
  variante: Variante;
  tamano: Tamano;
  inactivo: boolean;
  ancho: boolean;
}) {
  return [
    'inline-flex items-center justify-center gap-2 rounded-medio font-marca font-bold',
    'transition-[filter,background-color] duration-150',
    FOCO,
    /* `plano` ignores `tamano`: it is a text link, so it takes the
       44px floor and little horizontal padding. Sharing a row, that
       padding is width the other button needs. */
    variante === 'plano'
      ? ancho
        ? 'min-h-control px-6'
        : 'min-h-control px-3'
      : ALTO[tamano],
    inactivo
      ? variante === 'plano'
        ? 'bg-transparent text-texto-apagado'
        : INACTIVO
      : `${FONDO[variante]} ${TEXTO[variante]}`,
    inactivo ? 'cursor-not-allowed' : 'cursor-pointer',
    tamano === 'compacto' && variante !== 'plano' ? 'text-[14px]' : 'text-[16px]',
    /* Full width by default: that is how it appears on every screen
       of the app. On the web a form in a 560px column does the same,
       and `ancho={false}` is for a button sharing a row. */
    ancho ? 'w-full' : 'shrink',
  ].join(' ');
}

/* A label that wraps turns a 56px button into an 80px one and breaks
   the row it sits in. Truncating is the lesser failure, and the
   labels are short verbs. */
const ETIQUETA = 'truncate';

export function Boton({
  children,
  alTocar,
  a,
  variante = 'principal',
  tamano = 'normal',
  cargando = false,
  deshabilitado = false,
  ancho = true,
  etiqueta,
  tipo = 'button',
}: {
  /** A verb: «Responder», «Cobrar 15 minutos». Never «OK». */
  children: ReactNode;
  alTocar?: () => void;
  /** Makes it a link. Use for navigation, never for an action. */
  a?: string;
  variante?: Variante;
  tamano?: Tamano;
  cargando?: boolean;
  deshabilitado?: boolean;
  ancho?: boolean;
  /** Overrides the accessible name when the label is not enough. */
  etiqueta?: string;
  tipo?: 'button' | 'submit';
}) {
  /* A button that is working is not a button that is broken, but both
     must stop accepting clicks — a double-submitted answer is a real
     bug, and the second click is always an accident. */
  const inactivo = deshabilitado || cargando;
  const clase = clases({ variante, tamano, inactivo, ancho });

  if (a && !inactivo) {
    /* An absolute URL is a real `<a>`, not a router `Link`.
       React Router does hand absolute URLs to the browser —
       measured, the click does leave the site — but a `Link` to
       one still cannot open in a new tab, and the one external
       link this app has is a 107 MB download. Sending a learner
       out of their session to fetch it loses them the site. */
    if (/^https?:\/\//.test(a)) {
      return (
        <a
          href={a}
          target="_blank"
          /* `noopener` closes the window.opener hole; `noreferrer`
             keeps this app's URL out of the destination's logs. */
          rel="noopener noreferrer"
          className={clase}
          aria-label={etiqueta}
        >
          <span className={ETIQUETA}>{children}</span>
        </a>
      );
    }

    return (
      <Link to={a} className={clase} aria-label={etiqueta}>
        <span className={ETIQUETA}>{children}</span>
      </Link>
    );
  }

  return (
    <button
      type={tipo}
      onClick={alTocar}
      disabled={inactivo}
      aria-label={etiqueta}
      aria-busy={cargando || undefined}
      className={clase}
    >
      {cargando ? (
        <span
          aria-hidden="true"
          className="h-4 w-4 shrink-0 animate-spin rounded-pildora border-2 border-current border-t-transparent"
        />
      ) : null}
      <span className={ETIQUETA}>{children}</span>
    </button>
  );
}
