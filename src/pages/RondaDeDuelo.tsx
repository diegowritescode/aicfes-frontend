import { Navigate, useLocation, useNavigate, useParams } from 'react-router-dom';
import { Marco } from '@/shared/ui';
import { PantallaRondaDeDuelo } from '@/features/duelos/components/PantallaRondaDeDuelo';
import { useMisDuelos } from '@/features/duelos/hooks/useDuelos';

/**
 * Playing one round of a duel.
 *
 * `enTarea`, so the navigation disappears: this is one task, and a
 * bar underneath it is an invitation to abandon a scored round
 * halfway. The same decision `Repaso` makes, for the same reason.
 *
 * The opponent's name arrives in the router's state, put there by
 * the list. A learner who opens this URL directly — a reload, a
 * bookmark, a link — has no state, so the name is recovered from
 * the duels list instead. Falling back to «tu rival» without trying
 * would turn a reload into a duel against nobody.
 */
export default function RondaDeDuelo() {
  const { id } = useParams<{ id: string }>();
  const { state } = useLocation() as { state?: { contra?: string } };
  const ir = useNavigate();
  const duelos = useMisDuelos();

  const delEstado = state?.contra;
  const delServidor = duelos.duelos.find((d) => d.id === id)?.contra?.alias;
  const contra = delEstado ?? delServidor ?? 'tu rival';

  const rival = duelos.duelos.find((d) => d.id === id)?.contra?.id ?? null;

  /* `<Navigate>` rather than calling `ir()` here: navigating during
     render is a side effect in the render body, which React warns
     about and which fires again on every re-render until it
     lands. */
  if (!id) return <Navigate to="/duelos" replace />;

  return (
    <Marco enTarea>
      <PantallaRondaDeDuelo
        dueloId={id}
        contra={contra}
        onSalir={() => ir('/duelos')}
        /* Only offered when the rival's id is known, which means the
           duels list has loaded. A «Revancha» that fires with no id
           would be a button that does nothing. */
        onRevancha={
          rival
            ? () => {
                void duelos.retar(rival).then(() => ir('/duelos'), () => undefined);
              }
            : undefined
        }
        retando={duelos.retando}
      />
    </Marco>
  );
}
