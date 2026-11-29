import { useNavigate } from 'react-router-dom';
import { Marco } from '@/shared/ui';
import { PantallaAmigos } from '@/features/duelos/components/PantallaAmigos';
import { useMisDuelos } from '@/features/duelos/hooks/useDuelos';

export default function Amigos() {
  const ir = useNavigate();
  const duelos = useMisDuelos();

  return (
    <Marco>
      <PantallaAmigos
        onVerPerfil={(usuarioId) => ir(`/jugador/${usuarioId}`)}
        /* Challenging from here goes to the duels list, which is
           where the new duel appears. Staying put would leave the
           learner looking at a screen that did not change. */
        onRetar={(usuarioId) => {
          void duelos.retar(usuarioId).then(() => ir('/duelos'), () => undefined);
        }}
        retando={duelos.retando}
      />
    </Marco>
  );
}
