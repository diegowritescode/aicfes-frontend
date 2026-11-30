import { useNavigate } from 'react-router-dom';
import { Marco } from '@/shared/ui';
import { PantallaDuelos } from '@/features/duelos/components/PantallaDuelos';

/**
 * The duels list.
 *
 * In the app this and the round are one screen switching on state.
 * Here they are two routes, because a browser has a URL and a back
 * button and a learner expects both to work — leaving a round should
 * go back to the list, not out of the app.
 */
export default function Duelos() {
  const ir = useNavigate();

  return (
    /* `lectura`, which is what this page always was. It carried
       `ancho` with a comment claiming two columns from `lg`; the two
       columns were removed inside `PantallaDuelos` (its own comment
       says why) and the frame was never narrowed to match.

       Measured at 1440px: 560px of painted content inside a 1100px
       frame, 24px of space on the left against 516px on the right.
       That 492px imbalance is the page reading as crooked. */
    <Marco forma="lectura">
      <PantallaDuelos
        onJugar={(dueloId, contra) =>
          /* The opponent's name travels in the URL's state rather
             than being refetched: the round's own request does not
             carry it, and a round that opens saying «Duelo contra
             Rival» has lost the one thing that makes it a duel. */
          ir(`/duelos/${dueloId}`, { state: { contra } })
        }
        onVerPerfil={(usuarioId) => ir(`/jugador/${usuarioId}`)}
      />
    </Marco>
  );
}
