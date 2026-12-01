import { useState } from 'react';
import { Navigate, useNavigate, useParams } from 'react-router-dom';
import { Aviso, Marco } from '@/shared/ui';
import { PantallaPerfil } from '@/features/duelos/components/PantallaPerfil';
import { DialogoDenuncia } from '@/features/duelos/components/DialogoDenuncia';
import { useAmigos, useMisDuelos } from '@/features/duelos/hooks/useDuelos';

/**
 * Somebody else's profile, at its own URL.
 *
 * A route rather than a panel, because Diego asked for exactly this
 * — «buscar y verlo, y si me gusta lo que veo pues le envío la
 * soli, como en Facebook» — and on the web that shape comes with an
 * address you can go back from and share.
 *
 * The mutations live here and are handed down. The profile screen
 * renders what the server sent and owns no friendship logic; a
 * profile that could itself change a friendship would be a second
 * place where that lives.
 */
export default function Jugador() {
  const { id } = useParams<{ id: string }>();
  const ir = useNavigate();
  const amigos = useAmigos();
  const duelos = useMisDuelos();
  const [denunciando, setDenunciando] = useState<{ id: string; alias: string } | null>(null);

  if (!id) return <Navigate to="/duelos" replace />;

  return (
    <Marco>
      {/* Why the challenge did not happen. Same bug as `/amigos`:
          the rejection was discarded, so pressing «Retar» when the
          server refused did nothing visible. The server has six
          distinct reasons and writes a sentence for each. */}
      {duelos.falloAlRetar ? (
        <div className="mb-4">
          <Aviso
            mensaje={duelos.falloAlRetar.mensaje}
            detalle={duelos.falloAlRetar.detalle}
          />
        </div>
      ) : null}

      <PantallaPerfil
        usuarioId={id}
        alPedirAmistad={(usuarioId) => void amigos.pedir(usuarioId)}
        pidiendoAmistad={amigos.pidiendo}
        /* Challenging goes back to the list, which is where the new
           duel appears. Staying on the profile would leave the
           learner looking at a screen that did not change. */
        alRetar={(rivalId) => {
          void duelos.retar(rivalId).then(() => ir('/duelos'), () => undefined);
        }}
        alDenunciar={(perfil) =>
          setDenunciando({ id: perfil.id, alias: perfil.alias ?? 'esta persona' })
        }
      />

      {denunciando ? (
        <DialogoDenuncia
          jugadorId={denunciando.id}
          alias={denunciando.alias}
          onCerrar={() => setDenunciando(null)}
        />
      ) : null}
    </Marco>
  );
}
