import type { Duelo } from '../api/esquemas';

/**
 * What a finished duel says, score included when there is one.
 *
 * Its own file rather than an export beside `FilaDeDuelo`: a module
 * that exports both a component and a plain function breaks React's
 * fast refresh, which eslint reports — the whole file reloads
 * instead of the component, losing its state.
 */
export function marcadorDicho(duelo: Duelo): string {
  if (duelo.miMarcador && duelo.marcadorDelOtro) {
    return `${duelo.miMarcador.aciertos} contra ${duelo.marcadorDelOtro.aciertos}`;
  }
  return 'Terminado';
}
