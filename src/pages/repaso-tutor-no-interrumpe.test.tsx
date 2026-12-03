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

/* El modal real importa `@/services/api`, que al cargarse exige
   VITE_API_URL (no definido en CI) y además fetchea y hace scrollIntoView
   al montar. Nada de eso es lo que se prueba aquí: lo que importa es si el
   modal se monta o no. Se sustituye por un doble ligero que solo expone el
   mismo `role="dialog"` y aria-label, para que «aparece / no aparece» sea
   una aserción real sin arrastrar el árbol del modal ni la red. */
vi.mock('@/components/examen/ModalTutoria', () => ({
  ModalTutoria: () => (
    <div role="dialog" aria-label="Repasemos esta pregunta" />
  ),
}));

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
