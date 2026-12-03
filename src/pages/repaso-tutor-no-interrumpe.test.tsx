// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi, beforeEach } from 'vitest';
import { cleanup, render, screen, fireEvent } from '@testing-library/react';
import type { ErrorPendiente } from '@/features/repaso/api/esquemas';

/**
 * ADR 17, ported to the web: responder no abre el tutor por su cuenta.
 *
 * Diego answered a question on the phone and, before he could see which
 * option was right or read the explanation, the tutoring panel opened
 * over it asking what he had been thinking. He reported it as a bug. The
 * decision that came out of it: the tutor is a button the learner
 * chooses, never something that opens itself over the result.
 *
 * A first version of the web repaso opened it automatically on a wrong
 * answer — the same mistake — and shipped before this guard existed.
 * This pins the behaviour: after answering wrong the modal is NOT in the
 * document, and it IS once the learner presses «Entender esto mejor».
 */

// The tutor modal fetches on mount; stub the API so nothing hits the net.
// The stub also lets the panel render its dialog so «opens on the button»
// is a real assertion, not a request that never resolves.
vi.mock('@/services/api', async (importOriginal) => {
  const actual = await importOriginal<typeof import('@/services/api')>();
  return {
    ...actual,
    abrirTutoria: vi.fn(async () => ({
      success: true,
      data: { mensajes: [], esperaDefensa: true, turnosRestantes: 3 },
    })),
    enviarDefensa: vi.fn(async () => ({ success: true, data: null })),
    enviarMensajeTutoria: vi.fn(async () => ({ success: true, data: null })),
  };
});

import { PreguntaDeRepaso } from './Repaso';

const ERROR: ErrorPendiente = {
  itemId: 'it1',
  area: 'MAT',
  pregunta: '¿Cuánto es 2 + 2?',
  contexto: null,
  opciones: { A: 'Tres', B: 'Cuatro', C: 'Cinco', D: 'Seis' },
  respuesta_correcta: 'B',
  explicaciones: {
    A: 'Tres se queda corto por uno.',
    B: 'Sí, dos más dos son cuatro.',
    C: 'Cinco se pasa por uno.',
    D: 'Seis se pasa por dos.',
  },
  falladaEn: '2026-12-01T00:00:00Z',
  veces: 2,
};

function pintar() {
  return render(
    <PreguntaDeRepaso
      error={ERROR}
      indice={0}
      total={3}
      alResponder={() => {}}
      alSiguiente={() => {}}
    />,
  );
}

const TITULO_MODAL = 'Repasemos esta pregunta';

// Sin globals en vitest.config, el cleanup automático de testing-library
// no se registra solo: cada render se apila en el mismo document.
afterEach(cleanup);

// jsdom no implementa scrollIntoView, y el modal lo llama al montar para
// mantener el último mensaje a la vista. Stub para que no reviente.
beforeEach(() => {
  // jsdom no lo implementa en runtime, aunque el tipo exista.
  Element.prototype.scrollIntoView = () => {};
});

describe('responder en el repaso resuelve la pregunta', () => {
  beforeEach(() => vi.clearAllMocks());

  it('responder mal no abre el tutor por su cuenta', () => {
    pintar();
    // Marca la opción incorrecta A (la correcta es B).
    fireEvent.click(screen.getByRole('radio', { name: /Tres/ }));
    expect(
      screen.queryByRole('dialog', { name: TITULO_MODAL }),
      'el tutor vuelve a taparle el resultado antes de que lo vea',
    ).toBeNull();
  });

  it('la explicación se pinta al responder, sin el modal', () => {
    pintar();
    fireEvent.click(screen.getByRole('radio', { name: /Tres/ }));
    // La razón del error de la opción elegida (A) está en pantalla, no
    // detrás de un modal.
    expect(screen.getByText('Tres se queda corto por uno.')).toBeTruthy();
    expect(screen.queryByRole('dialog', { name: TITULO_MODAL })).toBeNull();
  });

  it('el tutor sigue siendo un botón que el estudiante escoge', () => {
    pintar();
    fireEvent.click(screen.getByRole('radio', { name: /Tres/ }));
    const boton = screen.getByRole('button', { name: /Entender esto mejor/ });
    fireEvent.click(boton);
    expect(
      screen.getByRole('dialog', { name: TITULO_MODAL }),
      'tras pulsar el botón el tutor sí aparece',
    ).toBeTruthy();
  });

  it('acertar no ofrece el tutor', () => {
    pintar();
    // Marca la correcta B.
    fireEvent.click(screen.getByRole('radio', { name: /Cuatro/ }));
    expect(screen.queryByRole('button', { name: /Entender esto mejor/ })).toBeNull();
  });
});
