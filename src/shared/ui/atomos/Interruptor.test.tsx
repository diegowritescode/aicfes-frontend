/**
 * @vitest-environment jsdom
 */
import { afterEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { Interruptor } from './Interruptor';

/**
 * A switch, exercised rather than read.
 *
 * Two of these settings decide who can find a minor and who can
 * read their progress, so what matters is not how the control
 * looks: it is that the state it reports is the state it is in, and
 * that a click asks for the opposite of what is showing.
 *
 * `aria-checked` is the assertion in every case, because that is
 * what a screen reader announces. A switch that looks on and
 * reports off tells a learner their progress is private when it is
 * public.
 */
/* Explicit, because this project runs vitest without `globals`, and
   testing-library only registers its automatic cleanup when it can
   see a global `afterEach`. Without it each render stacks in the
   same document and the second query finds two switches. */
afterEach(cleanup);

describe('el interruptor', () => {
  it('dice si está encendido', () => {
    render(<Interruptor valor alCambiar={() => {}} etiqueta="Mostrar mi progreso" />);
    expect(screen.getByRole('switch', { name: 'Mostrar mi progreso' })).toHaveProperty(
      'ariaChecked',
      'true',
    );
  });

  it('dice si está apagado', () => {
    render(<Interruptor valor={false} alCambiar={() => {}} etiqueta="Mostrar mi progreso" />);
    expect(screen.getByRole('switch', { name: 'Mostrar mi progreso' })).toHaveProperty(
      'ariaChecked',
      'false',
    );
  });

  it('pide lo contrario de lo que muestra', () => {
    const alCambiar = vi.fn();
    const { rerender } = render(
      <Interruptor valor={false} alCambiar={alCambiar} etiqueta="Que otros me encuentren" />,
    );

    fireEvent.click(screen.getByRole('switch'));
    expect(alCambiar).toHaveBeenCalledWith(true);

    rerender(
      <Interruptor valor alCambiar={alCambiar} etiqueta="Que otros me encuentren" />,
    );
    fireEvent.click(screen.getByRole('switch'));
    expect(alCambiar).toHaveBeenLastCalledWith(false);
  });

  it('no se mueve solo: el valor lo manda quien lo usa', () => {
    /* Controlled, deliberately. A switch that flips itself and then
       waits for the server shows the learner a setting that may
       never have been saved — and these two settings are about who
       can reach a minor. */
    const { container } = render(
      <Interruptor valor={false} alCambiar={() => {}} etiqueta="Que otros me encuentren" />,
    );
    fireEvent.click(screen.getByRole('switch'));
    expect(container.querySelector('[role="switch"]')).toHaveProperty('ariaChecked', 'false');
  });

  it('deshabilitado no llama a nadie', () => {
    const alCambiar = vi.fn();
    render(
      <Interruptor valor={false} alCambiar={alCambiar} etiqueta="Mostrar mi progreso" deshabilitado />,
    );
    fireEvent.click(screen.getByRole('switch'));
    expect(alCambiar).not.toHaveBeenCalled();
  });

  it('la bolita se coloca con flex, no con un desplazamiento fijo', () => {
    /* Measured in the browser: `translate-x-[20px]` has to agree
       with the track's width, its padding and the knob's size all
       at once, and it stopped agreeing the moment a flex parent
       squeezed the track from 48px to 44 — the knob stuck 4px out
       of its own track. jsdom computes no layout, so this pins the
       mechanism instead: the track positions the knob, and nothing
       hard-codes a distance. */
    const { container } = render(
      <Interruptor valor alCambiar={() => {}} etiqueta="Mostrar mi progreso" />,
    );
    const pista = container.querySelector('[role="switch"] > span');
    expect(pista?.className).toContain('justify-end');
    expect(pista?.className).toContain('shrink-0');
    expect(container.innerHTML).not.toMatch(/translate-x-\[/);
  });
});
