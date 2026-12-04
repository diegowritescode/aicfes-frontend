/**
 * @vitest-environment jsdom
 */
import { afterEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';

/**
 * The warm-up loader, exercised rather than read.
 *
 * Three things have to hold, because each one is a promise to the
 * learner that a source-grep could not check:
 *
 *  - The warm-up is NOT scored. The whole justification for showing a
 *    question here is that a wrong answer is free, so the test proves
 *    answering one calls nothing that records an answer or a session.
 *    It mocks the api module and asserts only the bank read is ever
 *    called.
 *  - It degrades to the bar. An empty bank is the common case for a new
 *    learner, and the wait still has to work — so with no questions
 *    there is a progress bar and no question UI.
 *  - Answering teaches. Picking an option reveals the right one and its
 *    explanation, whether the pick was right or wrong, because this is
 *    practice and not a test.
 */

const getCalentamiento = vi.fn();

vi.mock('@/services/api', () => ({
  // Only this one is real to the component. Everything else on the
  // module is listed so that importing it cannot accidentally reach a
  // scoring call — if the component ever imports one, this surfaces it.
  getCalentamiento: (...args: unknown[]) => getCalentamiento(...args),
  postAnswers: vi.fn(() => {
    throw new Error('a warm-up must never post answers');
  }),
  startStudySession: vi.fn(() => {
    throw new Error('a warm-up must never start a session');
  }),
  completeStudySession: vi.fn(() => {
    throw new Error('a warm-up must never complete a session');
  }),
}));

import { CalentamientoLoader } from './CalentamientoLoader';

const base = {
  titulo: 'Preparando su práctica',
  subtitulo: 'Estamos armando sus preguntas.',
  progress: 40,
  elapsedSeconds: 12,
  onCancel: () => {},
};

function preguntaMat() {
  return {
    id: 'bank-1',
    area: 'MAT' as const,
    dificultad: 'facil',
    contexto: null,
    pregunta: '¿Cuánto es 2 + 2 × 3?',
    opciones: { A: '12', B: '8', C: '10', D: '6' },
    respuesta_correcta: 'B',
    explicaciones: { B: 'Primero la multiplicación: 2×3=6, luego 2+6=8.' },
    figura: null,
  };
}

afterEach(() => {
  cleanup();
  getCalentamiento.mockReset();
});

describe('el loader de calentamiento', () => {
  it('siempre muestra la barra de avance, haya banco o no', async () => {
    getCalentamiento.mockResolvedValue([]);
    render(<CalentamientoLoader {...base} />);
    expect(screen.getByRole('progressbar', { name: /avance/i })).toBeTruthy();
    // Con banco vacío no hay pregunta: solo la espera.
    await waitFor(() => expect(getCalentamiento).toHaveBeenCalled());
    expect(screen.queryByRole('radiogroup')).toBeNull();
  });

  it('muestra una pregunta del banco cuando lo hay', async () => {
    getCalentamiento.mockResolvedValue([preguntaMat()]);
    render(<CalentamientoLoader {...base} />);
    expect(await screen.findByText('¿Cuánto es 2 + 2 × 3?')).toBeTruthy();
    // Deja claro que es calentamiento, no evaluación.
    expect(screen.getByText(/no cuenta/i)).toBeTruthy();
  });

  it('al responder revela la correcta y su explicación', async () => {
    getCalentamiento.mockResolvedValue([preguntaMat()]);
    render(<CalentamientoLoader {...base} />);
    await screen.findByText('¿Cuánto es 2 + 2 × 3?');

    // Elige una incorrecta a propósito: la explicación de la correcta
    // debe aparecer igual, porque es para aprender.
    fireEvent.click(screen.getByText('12'));
    expect(
      await screen.findByText(/Primero la multiplicación/i),
    ).toBeTruthy();
  });

  it('no llama a nada que registre respuestas ni sesiones', async () => {
    const api = await import('@/services/api');
    getCalentamiento.mockResolvedValue([preguntaMat()]);
    render(<CalentamientoLoader {...base} />);
    await screen.findByText('¿Cuánto es 2 + 2 × 3?');

    fireEvent.click(screen.getByText('8')); // la correcta
    await screen.findByText(/Primero la multiplicación/i);

    expect(api.postAnswers).not.toHaveBeenCalled();
    expect(api.startStudySession).not.toHaveBeenCalled();
    expect(api.completeStudySession).not.toHaveBeenCalled();
    // Lo único que tocó la red fue el banco.
    expect(getCalentamiento).toHaveBeenCalledTimes(1);
  });
});
