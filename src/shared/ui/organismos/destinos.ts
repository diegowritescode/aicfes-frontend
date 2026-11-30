/**
 * Where the app goes, and where it deliberately does not.
 *
 * The list lives apart from the components that draw it, so both
 * shapes — the bottom bar and the side rail — read one source. When
 * the destinations were written out twice they drifted: the sidebar
 * carried a section called «IA y recursos» that was permanently
 * empty, and the mobile strip scrolled horizontally so the fourth
 * destination was off-screen until you dragged it.
 */

/* Drawn as paths rather than pulled from an icon package, matching
   the app's set exactly — same glyphs, same 1.9 stroke. The project
   already depends on `lucide-react`, but its icons are not these, and
   a bar that differs between the phone and the browser is the drift
   this whole redesign exists to end. */
export const ICONOS = {
  casa: 'M3 11l9-8 9 8M5 10v10h14V10',
  pesa: 'M4 9v6M20 9v6M7 7v10M17 7v10M7 12h10',
  mando:
    'M7 12h4M9 10v4M15.5 11.5h.01M18 13.5h.01M8 7h8a5 5 0 0 1 5 5v1a4 4 0 0 1-7 2.8L13 15h-2l-1 .8A4 4 0 0 1 3 13v-1a5 5 0 0 1 5-5Z',
  reloj: 'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18M12 7v5l3 2',
  yo: 'M12 3a4 4 0 1 0 0 8 4 4 0 0 0 0-8M4 21a8 8 0 0 1 16 0',
} as const;

export interface Destino {
  readonly ruta: string;
  readonly icono: keyof typeof ICONOS;
  readonly nombre: string;
  /** Routes that light this destination up besides its own. */
  readonly tambien?: readonly string[];
}

export const DESTINOS: readonly Destino[] = [
  { ruta: '/dashboard', icono: 'casa', nombre: 'Inicio' },
  {
    ruta: '/generacion-especializada',
    icono: 'pesa',
    nombre: 'Entrenar',
    tambien: ['/generacion-libre', '/generacion-mixta'],
  },
  /* `/jugar` and not `/contrarreloj`. The web's Jugar went straight
     to the time trial, which left duels unreachable from the
     navigation entirely — the app groups both modes behind one
     destination and the browser had half of it. */
  {
    ruta: '/jugar',
    icono: 'mando',
    nombre: 'Jugar',
    tambien: ['/contrarreloj', '/duelos', '/amigos'],
  },
  { ruta: '/repaso', icono: 'reloj', nombre: 'Repaso', tambien: ['/results'] },
  /* «Yo» and not «Simulacro» in the fifth slot.

     Both wanted it and five is the ceiling. A sitting is something
     a learner does every week or two, and it already has a door on
     the dashboard — a card under «otras formas de practicar» that
     says what it is and how long it takes. «Yo» is opened daily and
     had no door at all: the web's `/perfil` was the alias form, and
     the level and streak lived in a panel wedged into the bottom of
     the rail.

     The glyph was already the person — it sat on «Simulacro», where
     it never meant anything. */
  {
    ruta: '/yo',
    icono: 'yo',
    nombre: 'Yo',
    tambien: ['/perfil', '/materias', '/retos', '/informe', '/ajustes', '/logros', '/avatar'],
  },
];

/**
 * Routes that show no navigation at all.
 *
 * One task each. A nav bar on an answering screen is an invitation to
 * abandon a session halfway, and the app makes this structural rather
 * than remembered by keeping those screens outside the tab group.
 * React Router has no such grouping, so the list is here — and a test
 * pins it, because a list is exactly the kind of thing that rots.
 */
const SIN_NAVEGACION = ['/', '/login', '/registro', '/test'];

/** A sitting in progress. `/simulacro` itself is a start screen. */
const ES_TAREA = (ruta: string) =>
  SIN_NAVEGACION.includes(ruta) ||
  /^\/simulacro\/[^/]+$/.test(ruta) ||
  /* A duel round is scored and one task: a bar under it invites
     abandoning it halfway, and the round cannot be resumed from
     where it was left. */
  /^\/duelos\/[^/]+$/.test(ruta);

export function hayNavegacion(ruta: string): boolean {
  return !ES_TAREA(ruta);
}

export function activo(destino: Destino, ruta: string): boolean {
  if (ruta === destino.ruta) return true;
  if (destino.tambien?.includes(ruta)) return true;
  /* A nested route keeps its parent lit: `/feedback/abc` belongs to
     Repaso, and a bar with nothing selected tells the learner they
     are nowhere. */
  return ruta.startsWith(`${destino.ruta}/`);
}
