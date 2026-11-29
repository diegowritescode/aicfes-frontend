/**
 * @vitest-environment jsdom
 */
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { act, renderHook } from '@testing-library/react';
import { useSonido } from './useSonido';

/**
 * The sound of a duel, exercised rather than read.
 *
 * This file runs the hook against a fake `Audio`, because the two
 * things worth protecting here are both behaviours and neither is
 * visible in the source:
 *
 *  1. **Muted means silent.** The toggle is a learner in a classroom
 *     deciding not to be the person whose phone beeps. A regression
 *     that leaves `sonar` playing anyway is not a cosmetic bug.
 *
 *  2. **The unlock happens inside the click.** Browsers refuse
 *     `play()` until a gesture, and the refusal is a rejected promise
 *     — silent. So the end-of-duel tone, which fires from a server
 *     response rather than from a click, is only audible because all
 *     four players were primed during the first `sonar`. A refactor
 *     that moves the priming into an effect would pass a source-
 *     reading guard and leave every duel ending in silence.
 *
 * A source-reading guard was the alternative and is strictly weaker:
 * it sees the shape of `preparar` and cannot see whether anything
 * calls it.
 */

interface Instancia {
  readonly url: string;
  readonly play: ReturnType<typeof vi.fn>;
  readonly pause: ReturnType<typeof vi.fn>;
  muted: boolean;
  currentTime: number;
}

let creadas: Instancia[] = [];
/** Whether the fake browser is still refusing to play. */
let bloqueado = false;

class AudioFalso {
  muted = false;
  currentTime = 0;
  preload = '';
  play: ReturnType<typeof vi.fn>;
  pause = vi.fn();

  constructor(public url: string) {
    this.play = vi.fn(() =>
      bloqueado ? Promise.reject(new Error('NotAllowedError')) : Promise.resolve(),
    );
    creadas.push(this as unknown as Instancia);
  }

  removeAttribute() {
    /* Nothing to do; `creadas` keeps the record for assertions. */
  }
}

beforeEach(() => {
  creadas = [];
  bloqueado = false;
  localStorage.clear();
  vi.stubGlobal('Audio', AudioFalso);
});

afterEach(() => {
  vi.unstubAllGlobals();
});

const deUrl = (nombre: string) => creadas.filter((a) => a.url.includes(nombre));

describe('el sonido de un duelo', () => {
  it('empieza encendido cuando nadie lo ha apagado', () => {
    const { result } = renderHook(() => useSonido());
    /* On by default, for the app's reason: a game whose sound has to
       be discovered in settings is a game nobody hears. */
    expect(result.current.activo).toBe(true);
  });

  it('suena al pedirlo', () => {
    const { result } = renderHook(() => useSonido());

    act(() => result.current.sonar('acierto'));

    const acierto = deUrl('acierto');
    expect(acierto).toHaveLength(1);
    expect(acierto[0].play).toHaveBeenCalled();
  });

  it('silenciado no suena', () => {
    const { result } = renderHook(() => useSonido());

    act(() => result.current.alternar());
    expect(result.current.activo).toBe(false);

    act(() => result.current.sonar('acierto'));

    /* Nothing was even constructed: a muted round must not fetch four
       audio files either. */
    expect(creadas).toHaveLength(0);
  });

  it('recuerda que lo apagaron, incluso al recargar', () => {
    const primero = renderHook(() => useSonido());
    act(() => primero.result.current.alternar());
    primero.unmount();

    const segundo = renderHook(() => useSonido());
    /* Synchronous read, so there is no first-answer window in which a
       muted learner hears a tone. */
    expect(segundo.result.current.activo).toBe(false);
  });
});

describe('el desbloqueo del navegador', () => {
  it('prepara los cuatro sonidos en el primer toque, no solo el pedido', () => {
    const { result } = renderHook(() => useSonido());

    act(() => result.current.sonar('acierto'));

    /* All four, because `victoria` and `derrota` fire from a server
       response and will never have a gesture of their own. */
    for (const nombre of ['acierto', 'fallo', 'victoria', 'derrota']) {
      expect(deUrl(nombre).length, `${nombre} no se preparó en el primer toque`).toBe(1);
    }
  });

  it('el sonido del final ya está desbloqueado cuando llega el resultado', () => {
    const { result } = renderHook(() => useSonido());

    /* The round: a tap, which is a gesture. */
    act(() => result.current.sonar('acierto'));
    const victoria = deUrl('victoria')[0];
    const antes = victoria.play.mock.calls.length;

    /* The end: no gesture anywhere near it. */
    act(() => result.current.sonar('victoria'));

    expect(victoria.play.mock.calls.length).toBeGreaterThan(antes);
    /* And it is not a second element: reusing the primed one is what
       makes it audible. */
    expect(deUrl('victoria')).toHaveLength(1);
  });

  it('no crea un reproductor nuevo por cada acierto', () => {
    const { result } = renderHook(() => useSonido());

    act(() => result.current.sonar('acierto'));
    act(() => result.current.sonar('acierto'));
    act(() => result.current.sonar('acierto'));

    /* Five correct answers in a round would otherwise build five
       elements, and the browser caps how many it will decode. */
    expect(deUrl('acierto')).toHaveLength(1);
  });

  it('un navegador que se niega a reproducir no rompe la ronda', () => {
    bloqueado = true;
    const { result } = renderHook(() => useSonido());

    /* The refusal arrives as a rejected promise. Unhandled, it is an
       unhandled rejection in the middle of a duel. */
    expect(() => act(() => result.current.sonar('acierto'))).not.toThrow();
  });
});
