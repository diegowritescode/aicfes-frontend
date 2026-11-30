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
