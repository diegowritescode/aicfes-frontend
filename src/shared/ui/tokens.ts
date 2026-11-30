/**
 * The design tokens, in one place — the same ones the app uses.
 *
 * Not chosen here. Every value is copied from
 * `movil/src/shared/ui/tokens.ts`, which took them from the validated
 * design system (https://claude.ai/artifact/4fxQ8Vc4XrDDN3BzXPfvnM)
 * after measuring contrast on each one. Two values there changed
 * because they failed a measurement, not because someone preferred
 * them; copying the measured values is the point.
 *
 * `tokens.test.ts` re-measures the contrast here AND asserts that
 * this file still agrees with the mobile one. A design system with
 * two sources of truth has none, and a web app that drifts purple is
 * how the blue template came back last time.
 *
 * Named by role, never by hue. `acento` can stop being purple
 * without a sweep through the codebase; `morado` could not.
 *
 * `tailwind.config.ts` re-exports these so a component can write
 * `bg-capa` instead of a style object.
 */

export const color = {
  /* Surfaces. The card separates from the background by being whiter,
     not by a border: that difference is the whole elevation system. */
  fondo: '#f7f6fc',
  capa: '#ffffff',
  capaAlta: '#f2f1f9',
  linea: '#ebeaf4',

  /* 3,36:1 against capa. The reference design used a prettier
     #d6d4e6, which measures 1,46:1 — a field nobody can see is a
     field nobody fills. */
  bordeControl: '#8c8a9e',

  texto: '#1a1a24',
  textoApagado: '#6b6977',

  /* The one structural colour. Once per screen: the button that says
     what the screen is for. */
  acento: '#6a57e0',
  sobreAcento: '#ffffff',
  acentoTexto: '#5b48d4',
  acentoSuave: '#efecfd',

  /* The green light on the mark's toll barrier: the gate is up, the
     way is clear. Brighter than `ganado` on purpose — `ganado` is a
     result the learner earned and has to read, this is a lamp on a
     32 px logo. Only the mark uses it; nothing else should. */
  luzDePaso: '#34d399',

  /* What the learner earned. Never a button that moves forward. */
  ganado: '#258055',
  sobreGanado: '#ffffff',
  ganadoSuave: '#e8f6ee',

  /* A wrong answer. Amber, not red: failing here is the data that
     feeds the weakness profile, not an offence. */
  fallo: '#b4701c',
  falloSuave: '#fdf3e5',

  /* Only what can actually be lost: an unreviewed report, a dropped
     session. Never a learner's mistake — that is `fallo`. */
  alerta: '#c33a52',
  alertaSuave: '#fdecef',

  foco: '#6a57e0',
} as const;

/**
 * The colours an avatar can be, and the grey for nobody yet.
 *
 * Apart from the palette above on purpose and not reachable through
 * `color`: these are not roles. A learner recognises a friend in a
 * list by this colour, so it must NOT move when the accent does.
 */
export const colorAvatar = [
  '#6366F1', // índigo
  '#0891B2', // cian
  '#059669', // esmeralda
  '#D97706', // ámbar
  '#DC2626', // rojo
  '#7C3AED', // violeta
  '#DB2777', // rosa
  '#2563EB', // azul
] as const;

/** Nobody yet. Its own colour, so they do not all look like one person. */
export const colorAvatarSinNombre = '#64748B';

/** The ink on an avatar, for the one caller that needs a value. */
export const colorTintaDeAvatar = '#FFFFFF';

/**
 * One colour per exam area.
 *
 * Apart from the palette above and deliberately not reachable
 * through `color`, for the same reason `colorAvatar` is not: these
 * are identities, not roles. `acento` can stop being purple without
 * touching a class string — but Matemáticas must not change colour,
 * because a learner reads a progress chart by recognising which bar
 * is theirs.
 *
 * Web only. The app has no chart that needs them.
 *
 * Chosen to be distinguishable from each other at the width of a
 * progress bar and to sit calmly beside the accent. They are
 * surfaces, never text: at these values none carries body copy at
 * 4,5:1, and `tokens.test.ts` does not check them for it because
 * nothing is allowed to put text on them.
 */
export const colorDeArea = {
  MAT: '#4f6ef0',
  LC: '#8b5cf6',
  CN: '#0e9f6e',
  SOC: '#d98324',
  ING: '#c4476b',
} as const;

export type AreaConColor = keyof typeof colorDeArea;

export const espacio = {
  1: 4,
  2: 8,
  3: 12,
  4: 16,
  5: 20,
  6: 28,
} as const;

export const radio = {
  chico: 12,
  medio: 16,
  tarjeta: 20,
  pildora: 999,
} as const;

/**
 * Nothing touchable is smaller than `minimo`.
 *
 * 44 px is a finger, and it applies on the web too: this app is used
 * on a phone browser before it is used on a desktop. `anchoMaximo`
 * is what a column of reading text may grow to — the one token the
 * mobile app never needed to enforce, because a phone has no 1440 px
 * of width to spill into.
 */
export const control = {
  minimo: 44,
  boton: 56,
  opcion: 60,
  anchoMaximo: 560,
} as const;

/**
 * How wide a page is allowed to get, by what the page is FOR.
 *
 * Two numbers, and which one a page uses is decided by the page
 * itself — not by a list of routes kept somewhere else.
 *
 * What this replaces: `Marco` carried `['/dashboard', '/results']`
 * and widened exactly those two, while `/duelos` and `/jugar`
 * reached the same 1100px by calling `Marco` directly. Three ways
 * to be wide, no way to read off which a page was. Measured at
 * 1440px, neighbouring destinations jumped 560 → 1100 → 560, and
 * that jump is what reads as a page being "crooked" — the content
 * is centred in every case (measured: 0px off), it is the width
 * that lurches.
 *
 * `lectura` is for text somebody reads or answers: a question, a
 * form, an explanation. 720px rather than the app's 560 because a
 * browser is not a phone — 560px on a 1440px monitor is a ribbon
 * with 300px of dead margin either side. 720px holds roughly 90
 * characters of Inter at 16px, near the top of what stays
 * comfortable, and no wider.
 *
 * `rejilla` is for pages that list or compare: a dashboard, a duel
 * list, achievements. 1200px fits four cards at a readable size
 * with the rail already subtracted.
 */
export const anchoDePagina = {
  lectura: 720,
  rejilla: 1200,
} as const;

/**
 * The side rail's width, as a number the layout and its test share.
 *
 * The rail is `fixed`, so nothing reserves its space automatically:
 * the frame has to pad the content by exactly this much or the
 * column slides under it. Two hand-written `248`s used to say so in
 * a comment; now they say so in one place.
 */
export const riel = { ancho: 248 } as const;

export const tipo = {
  marca: 'Nunito',
  texto: 'Inter',
} as const;

/** Milliseconds. Shared so every screen animates at one speed. */
export const duracion = {
  pose: 420,
  parpadeoBaja: 110,
  parpadeoSube: 130,
  trazo: 180,
  rapido: 140,
} as const;

export type Color = keyof typeof color;
