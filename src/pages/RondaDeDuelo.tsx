import { Navigate, useLocation, useNavigate, useParams } from 'react-router-dom';
import { Aviso, Marco } from '@/shared/ui';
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
      {/* Why the rematch did not happen.

          The fourth copy of the same bug, and the one where a
          refusal is likeliest: the duel that just ended is still
          counted as open for a moment, so «Revancha» is exactly
          where the server says «Ya tiene un duelo abierto con esta
          persona». The comment below worries about «a button that
          does nothing» when the id is missing; swallowing the
          rejection made it do nothing with the id present too. */}
      {duelos.falloAlRetar ? (
        <div className="mb-4">
          <Aviso
            mensaje={duelos.falloAlRetar.mensaje}
            detalle={duelos.falloAlRetar.detalle}
          />
        </div>
      ) : null}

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
