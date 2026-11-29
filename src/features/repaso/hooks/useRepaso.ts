import { useCallback, useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import type { Fallo } from '@/core/http/cliente';
import type { Area } from '@/shared/model/icfes';
import { leerRepaso } from '../api/peticiones';

/**
 * The learner's outstanding mistakes.
 *
 * The area filter is part of the query key, so switching areas is a
 * separate cached result rather than a refetch that discards the one
 * they just looked at.
 */
export function useRepaso() {
  const cliente = useQueryClient();
  const [area, setArea] = useState<Area | null>(null);

  const consulta = useQuery({
    queryKey: ['repaso', area],
    queryFn: async () => {
      const r = await leerRepaso({ area: area ?? undefined });
      if (!r.ok) throw r.fallo;
      return r.datos;
    },
    staleTime: 60_000,
    /**
     * One retry, not three.
     *
     * React Query's default retries three times with a backoff, so
     * a failing endpoint leaves the screen in `isPending` for about
     * seven seconds — measured in a browser, where the page sat
     * showing a heading and nothing underneath it. The learner gets
     * neither a skeleton that means «wait» nor an error that means
     * «this did not work».
     *
     * The client underneath already handles the failure worth
     * retrying: an expired token is renewed and the request
     * repeated, once. A 500 is not going to answer differently
     * because we asked four times, and saying so quickly is more
     * honest than a long silence.
     *
     * The network dropping IS worth one more try, which is why this
     * is 1 and not 0.
     */
    retry: 1,
    retryDelay: 800,
  });

  /* After answering one, the list is wrong until the server recounts.
     Invalidating every area, not just the one on screen: a question
     cleared in Matemáticas changes the total too. */
  const recargar = useCallback(() => {
    void cliente.invalidateQueries({ queryKey: ['repaso'] });
  }, [cliente]);

  return {
    datos: consulta.data ?? null,
    cargando: consulta.isPending,
    fallo: (consulta.error as Fallo | null) ?? null,
    area,
    setArea,
    recargar,
  };
}
