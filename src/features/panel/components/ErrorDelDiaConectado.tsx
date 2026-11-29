import { useState } from 'react';
import { TarjetaErrorDelDia, esRespondible } from '@/components/dashboard/TarjetaErrorDelDia';
import { useErrorDelDia } from '../hooks/usePanel';
import { decidirMostrada } from '../model/pregunta-mostrada';

/**
 * The question of the day, with its data.
 *
 * Separate from the card so the card stays a pure render: the
 * dashboard and `/pregunta-del-dia` both show it, and duplicating
 * the fetch is how two copies of one screen drift apart.
 *
 * **The question is frozen once it arrives.** Answering invalidates
 * `error-del-dia`, the server then answers null, and reading the
 * live value on every render unmounted the card the instant the
 * learner picked an option — taking the explanation with it and
 * replacing it with «ya la respondiste». They answered and never
 * found out why they were wrong, which is the only reason the
 * question of the day exists. The app hit exactly this and has a
 * test named `explicacion-sobrevive`.
 *
 * `useState` holds the first answerable one it is given: the query
 * is still loading on the first render, so this cannot be decided
 * at mount.
 */
export function ErrorDelDiaConectado({
  alNoHaber,
}: {
  /** Rendered when there is honestly nothing to show. Passed in so
      the decision lives here, with the frozen copy, rather than in
      a screen reading the live value a second time. */
  alNoHaber?: (motivo: 'cargando' | 'ya-respondida' | 'sin-errores') => React.ReactNode;
} = {}) {
  const { pregunta, cargando, registrar } = useErrorDelDia();
  const [congelada, setCongelada] = useState<typeof pregunta>(null);
  if (!congelada && esRespondible(pregunta)) setCongelada(pregunta);

  /* The decision itself is in `model/pregunta-mostrada`, so it can
     be run in a test. A guard that read this file passed while the
     screen around it threw the answer away. */
  const decision = decidirMostrada({ viva: pregunta, congelada, cargando });

  if (decision.tipo === 'nada') return <>{alNoHaber?.(decision.motivo) ?? null}</>;

  return (
    <TarjetaErrorDelDia
      pregunta={decision.pregunta}
      alResponder={(elegida, acerto) =>
        registrar.mutate({ elegida, acerto, pregunta: decision.pregunta })
      }
    />
  );
}
