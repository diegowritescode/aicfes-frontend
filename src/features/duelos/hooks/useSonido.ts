import { useCallback, useEffect, useRef, useState } from 'react';
import { sonidoEstaActivo, guardarSonido } from '../model/preferencia-de-sonido';

/**
 * The four sounds a duel makes, in a browser.
 *
 * Same contract as `movil/src/features/duelos/hooks/useSonido.ts` —
 * `{ activo, sonar, alternar }` — so `useRondaDeDuelo` ports without
 * a change. What differs is everything underneath: `expo-audio`
 * becomes the DOM's `Audio`, `require()` of a bundled asset becomes a
 * URL under `/sonidos`, and `AsyncStorage` becomes `localStorage`.
 *
 * The tones themselves are the same four files, copied rather than
 * regenerated, so a duel sounds identical on both.
 *
 * **The browser's autoplay policy is the real difference.** Chrome,
 * Safari and Firefox refuse `play()` until the page has seen a user
 * gesture, and the refusal arrives as a rejected promise — not an
 * exception — so a plain `.play()` fails silently and leaves the
 * round mute with nothing in the console.
 *
 * Two of the four sounds are safe by construction: `acierto` and
 * `fallo` fire from a click on an option. The other two do not.
 * `victoria` and `derrota` play when the server answers the
 * submission, by which point the click that caused it is long over
 * and the browser no longer counts it as a gesture — on Safari in
 * particular, which measures the gesture rather than inheriting it
 * through a promise chain.
 *
 * So every player is created and primed on the FIRST sound of the
 * round, inside that click. A primed element stays playable for the
 * rest of the page's life, which is what makes the end-of-duel tone
 * audible at all.
 */

const FUENTES = {
  acierto: '/sonidos/acierto.m4a',
  fallo: '/sonidos/fallo.m4a',
  victoria: '/sonidos/victoria.m4a',
  derrota: '/sonidos/derrota.m4a',
} as const;

export type Sonido = keyof typeof FUENTES;

export function useSonido() {
  /* Starts on and is corrected from storage on mount. Unlike the
     app's version this read is synchronous, so there is no window in
     which the first answer of a round plays for someone who muted it.
     Kept as state anyway: the toggle has to re-render the button. */
  const [activo, setActivo] = useState(true);
  const reproductores = useRef<Partial<Record<Sonido, HTMLAudioElement>>>({});
  const preparado = useRef(false);

  useEffect(() => {
    setActivo(sonidoEstaActivo());

    return () => {
      /* No native handle to leak here, but an element left playing
         keeps a decoder alive and keeps making noise after the
         learner has navigated away from the round. */
      for (const a of Object.values(reproductores.current)) {
        try {
          a?.pause();
          a?.removeAttribute('src');
        } catch {
          /* Already gone. */
        }
      }
      reproductores.current = {};
      preparado.current = false;
    };
  }, []);

  /**
   * Creates all four players and unlocks them.
   *
   * Called from inside the first `sonar`, which is inside a click.
   * Each element is played muted and immediately paused: enough for
   * the browser to mark it as user-activated, silent enough that
   * nobody hears four tones at once.
   */
  const preparar = useCallback(() => {
    if (preparado.current) return;
    preparado.current = true;

    for (const [nombre, url] of Object.entries(FUENTES)) {
      try {
        const a = new Audio(url);
        a.preload = 'auto';
        a.muted = true;
        /* `void` rather than awaited: this runs inside a click and
           must not make the click wait on a network fetch. A
           rejection here is the autoplay refusal, which is exactly
           the case the unmuted `sonar` below also tolerates. */
        void a
          .play()
          .then(() => {
            a.pause();
            a.currentTime = 0;
            a.muted = false;
          })
          .catch(() => {
            a.muted = false;
          });
        reproductores.current[nombre as Sonido] = a;
      } catch {
        /* A duel must not die over a sound. */
      }
    }
  }, []);

  const sonar = useCallback(
    (cual: Sonido) => {
      if (!activo) return;

      try {
        preparar();

        let a = reproductores.current[cual];
        if (!a) {
          a = new Audio(FUENTES[cual]);
          reproductores.current[cual] = a;
        }

        /* Rewound rather than recreated, for the app's reason: five
           correct answers in a round would otherwise build five
           elements, and the browser caps how many it will decode at
           once. */
        a.currentTime = 0;
        /* The rejection is the autoplay refusal and a few other
           things the page cannot control — a tab the OS muted, a
           codec a particular build dislikes. Swallowed, because a
           round that throws over a tone is worse than a silent one. */
        void a.play().catch(() => undefined);
      } catch {
        /* Same. */
      }
    },
    [activo, preparar],
  );

  const alternar = useCallback(() => {
    setActivo((antes) => {
      const ahora = !antes;
      guardarSonido(ahora);
      /* Muting mid-round must stop what is already playing, not just
         prevent the next one. */
      if (!ahora) {
        for (const a of Object.values(reproductores.current)) {
          try {
            a?.pause();
          } catch {
            /* Already gone. */
          }
        }
      }
      return ahora;
    });
  }, []);

  return { activo, sonar, alternar };
}
