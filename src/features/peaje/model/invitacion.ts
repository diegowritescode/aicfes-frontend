/**
 * What the toll is, and why this page cannot be it.
 *
 * The toll is the product's premise: the social app stays
 * available, but now it costs five questions from the learner's own
 * weak topics. It is the one mechanic in AICFES with evidence
 * behind it — self-regulation was what predicted adolescents
 * staying in the one study with real usage logs, where a chatbot
 * predicted nothing.
 *
 * **A browser cannot do it, and this module exists so the page says
 * so plainly rather than implying otherwise.** Blocking another app
 * needs Android's usage-access and accessibility permissions; a web
 * page has no reach outside its own tab. There is no clever version
 * of this: a site that promises to pause Instagram and then does
 * not is worse than one that explains why it cannot.
 *
 * So the web's job here is to be honest and to point at the app.
 * Pure and separate from the screen because the copy is the whole
 * deliverable — it is the only place the product explains its
 * central feature to somebody who has not installed anything — and
 * because the download link is a claim this module can be tested
 * against: `invitacion.test.ts` fails if it points nowhere.
 */

/**
 * Where the signed APK lives.
 *
 * `aicfes-frontend` and not `LanguageLock`. The APKs went to the
 * private repo to keep binaries out of a public one — a decision
 * that no longer protects anything, because this repo is public and
 * carries the full source of both the app and the site. A release
 * link into a private repo answers 404 to every learner, which was
 * measured rather than assumed.
 *
 * `/releases/latest` and not a pinned version: a page that names
 * v25 is a page somebody has to remember to edit, and the one that
 * nobody edits serves an old build forever.
 */
export const DESCARGA_APK =
  'https://github.com/diegowritescode/aicfes-frontend/releases/latest';

/**
 * Whether the link is ready to show.
 *
 * **True since v25 was published, and verified without a session
 * rather than assumed.** `/releases/latest` answers 302 to the v25
 * tag and the asset itself answers 200 with 107 331 798 bytes —
 * the same size and the same `sha256:17f24ef0…` as the build that
 * was already shipped privately.
 *
 * It was false before that, and the reason is worth keeping: the
 * repository had no releases, so `/releases/latest` redirected to
 * an empty list. A learner who clicks «Descargar» and lands on an
 * empty GitHub page does not conclude «no hay release todavía»;
 * they conclude the app does not exist.
 *
 * Set it back to `false` if the releases are ever withdrawn.
 * `invitacion.test.ts` pins that nothing offers a download while
 * it is false.
 */
export const HAY_APK = true;

/** What a learner gets by installing, in the app's own words. */
export interface Promesa {
  readonly titulo: string;
  readonly detalle: string;
}

/**
 * The three things the toll does, said as the shield says them.
 *
 * Not marketing. Every line here is the app's own copy, because the
 * shield's wording was argued over for a reason: «no scolding and
 * no cheerleading — a learner who feels judged uninstalls rather
 * than answering five questions, and one who feels patronised does
 * the same».
 */
export const LO_QUE_HACE: readonly Promesa[] = [
  {
    titulo: 'Esta app está en pausa',
    detalle:
      'Abres Instagram y, en vez de Instagram, aparecen cinco preguntas de los temas que te están costando. La app no desaparece: ahora cuesta algo.',
  },
  {
    titulo: 'Cinco preguntas y entras',
    detalle:
      'Basta con responderlas, no con acertarlas. La explicación que sale después de cada una es donde se aprende, y acertar o no acertar no cambia eso.',
  },
  {
    titulo: 'Quince minutos de uso',
    detalle:
      'No de reloj: el tiempo solo corre mientras la app bloqueada está abierta. Si la cierras a los tres minutos, te quedan doce para después.',
  },
];

/**
 * Why the website cannot do this, said once and without excuses.
 *
 * The honest version matters more than it looks. A learner who
 * reads «próximamente en la web» waits for something that is not
 * coming; one who reads that a browser cannot see other apps
 * understands the app is not an upsell but the only place the
 * feature can exist.
 */
export const POR_QUE_NO_AQUI = {
  titulo: 'Esto no lo puede hacer una página web',
  detalle:
    'Un navegador solo ve su propia pestaña: no sabe qué otras apps tienes abiertas ni puede ponerse delante de ellas. Para pausar Instagram hay que pedirle permiso a Android, y eso solo lo puede hacer una app instalada.',
  /* Named so nobody reads the sentence above as «the website is
     worse». Everything else does work here, and the learner who
     cannot install the app has not lost the product. */
  loQueSiHay:
    'Todo lo demás funciona igual en esta página: entrenar, simulacros, duelos, repasar tus errores y tu plan de la semana.',
} as const;

/** Android only, and said before the download rather than after. */
export const SOLO_ANDROID =
  'Por ahora solo para Android. En iPhone no se puede pausar otra app sin que Apple lo apruebe, y eso todavía no está.';
