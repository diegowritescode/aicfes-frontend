import { useNavigate } from 'react-router-dom';
import { Aviso, Marco } from '@/shared/ui';
import { PantallaAmigos } from '@/features/duelos/components/PantallaAmigos';
import { useMisDuelos } from '@/features/duelos/hooks/useDuelos';

export default function Amigos() {
  const ir = useNavigate();
  const duelos = useMisDuelos();

  return (
    <Marco>
      <div className="flex flex-col gap-4">
        {/* Why the challenge did not happen.

            This screen used to swallow it: `.then(ok, () => undefined)`
            discarded the rejection, so pressing «Retar» when the
            server said no did nothing at all — no duel, no message,
            no console error. Reported from a browser as «le doy a
            retar y no pasa nada», and reproduced: the account had two
            pending duels and the limit is one per pair, so the server
            was answering «Ya tiene un duelo abierto con esta persona.
            Termínelo primero.» every time.

            The server has six distinct reasons to refuse and writes a
            sentence for each. Throwing them away turns a rule the
            learner could act on into a button that looks broken. */}
        {duelos.falloAlRetar ? (
          <Aviso
            mensaje={duelos.falloAlRetar.mensaje}
            detalle={duelos.falloAlRetar.detalle}
          />
        ) : null}

        <PantallaAmigos
          onVerPerfil={(usuarioId) => ir(`/jugador/${usuarioId}`)}
          /* Challenging from here goes to the duels list, which is
             where the new duel appears. Staying put would leave the
             learner looking at a screen that did not change.

             The rejection is NOT swallowed any more: it stays in the
             hook, the banner above renders it, and the navigation
             only happens on success. */
          onRetar={(usuarioId) => {
            void duelos.retar(usuarioId).then(
              () => ir('/duelos'),
              /* Handled by the banner. Rethrowing here would reach
                 the console as an unhandled rejection and tell the
                 learner nothing. */
              () => undefined,
            );
          }}
          retando={duelos.retando}
        />
      </div>
    </Marco>
  );
}
