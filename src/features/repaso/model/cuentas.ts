import type { Area } from '@/shared/model/icfes';
import type { Repaso } from '../api/esquemas';

/**
 * Cuántos errores pendientes hay, y por materia.
 *
 * Existe para que la respuesta salga de `resumen` y no de contar
 * `pendientes`, que es **una página y no la lista entera**:
 * `GET /api/repaso` corta en 20 por defecto y en 50 como máximo.
 *
 * El defecto que esto evita, reportado desde el navegador y medido
 * contra la base de producción con 53 errores (33 LC, 16 CN, 4 ING):
 * los chips sumaban 20 y repartían ese tope entre las materias que
 * cabían — «Lectura Crítica · 15» contra 33 reales. Al tocar ese
 * chip, la consulta volvía con `?area=LC`, el mismo tope gastado
 * entero en una materia, y la etiqueta saltaba a 20. Ninguno de los
 * dos números fue nunca cierto.
 *
 * Y las demás materias desaparecían: salían de una lista que, ya
 * filtrada, solo contenía una. Un filtro que se come la salida.
 */

/** El total que hay que mostrar, con o sin materia seleccionada. */
export function pendientesDe(datos: Repaso | null, area: Area | null): number {
  if (!datos) return 0;
  if (!area) return datos.resumen.pendientes;
  return datos.resumen.porArea.find((f) => f.area === area)?.pendientes ?? 0;
}

/**
 * Las materias con errores, siempre todas.
 *
 * Vienen de `resumen`, que el servidor calcula sobre todo, así que
 * filtrar por una materia no borra las otras del selector.
 */
export function materiasConErrores(
  datos: Repaso | null,
): ReadonlyArray<{ area: Area; cuantos: number }> {
  return (datos?.resumen.porArea ?? []).map((f) => ({
    area: f.area as Area,
    cuantos: f.pendientes,
  }));
}
