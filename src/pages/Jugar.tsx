import { useNavigate } from 'react-router-dom';
import { Boton, Chip, Marco, Tarjeta, Texto } from '@/shared/ui';
import { useAmigos, useMisDuelos } from '@/features/duelos/hooks/useDuelos';

/**
 * The two ways to play, and the people to play them with.
 *
 * Duels had a tab of its own and contrarreloj was filed under
 * training, which put the two competitive modes on opposite sides of
 * the app. They are the same thing to a learner — «las mismas
 * preguntas, pero contra alguien o contra el reloj» — so they are
 * one screen.
 *
 * Until now the web's «Jugar» went straight to contrarreloj, which
 * made duels unreachable from the navigation entirely.
 *
 * Ported from `movil/src/app/(pestanas)/jugar.tsx`.
 */
export default function Jugar() {
  const ir = useNavigate();

  /* Read here so the duel card can say how many are waiting. That
     number is the whole reason to open the screen on a given day,
     and a card that says «Duelos» and nothing else is a card nobody
     clicks. */
  const duelos = useMisDuelos();
  const amigos = useAmigos();

  /* Both counts, because both are something to act on: a challenge
     nobody accepted yet and a duel waiting to be played read the
     same to a learner — «alguien te está esperando». */
  const esperando = duelos.porAceptar.length + duelos.enCurso.length;
  const porResponder = amigos.porResponder.length;

  return (
    /* `ancho`, because this page is a grid and not a column. Without
       it `Marco` caps the content at the 560px reading measure and
       three cards resolve to about 155px each — the chip overflows
       its card and the copy comes out three words per line. Measured
       in the browser; it is the same mistake the profile screen made
       first. */
    <Marco ancho>
      <div className="flex flex-col gap-6">
        <div className="flex flex-col gap-2">
          <Texto estilo="titulo-grande">Jugar</Texto>
          <Texto estilo="cuerpo" className="text-texto-apagado">
            Las mismas preguntas, pero contra alguien o contra el reloj.
          </Texto>
        </div>

        {/* The accent goes to duels whether or not something is
            waiting: contrarreloj is always available and never
            urgent, so making it the loud one would be shouting about
            the thing that can wait. One accent per screen either
            way. */}
        <div className="flex flex-col gap-3 md:grid md:grid-cols-2 lg:grid-cols-3">
          <TarjetaJuego
            titulo="Duelos"
            dato={esperando > 0 ? `${esperando} esperando` : 'Cinco preguntas'}
            descripcion="Retas a alguien a las mismas cinco preguntas. Ganas si aciertas más, y el empate se decide por tiempo."
            variante="principal"
            alTocar={() => ir('/duelos')}
          />

          <TarjetaJuego
            titulo="Contrarreloj"
            dato="5 niveles"
            descripcion="Respondes con el reloj corriendo. En el examen real tienes 64 segundos por pregunta, y la escalera te lleva hasta ahí."
            variante="contorno"
            alTocar={() => ir('/contrarreloj')}
          />

          {/* Here and not in the profile: friends exist so there is
              somebody to duel, and this is the screen a learner
              opens looking for one. The requests waiting on them
              show in the figure, so the card itself says when it
              needs attention. */}
          <TarjetaJuego
            titulo="Amigos"
            dato={
              porResponder > 0
                ? `${porResponder} por responder`
                : `${amigos.amigos.length} ${amigos.amigos.length === 1 ? 'amigo' : 'amigos'}`
            }
            descripcion="Quién te retó, a quién invitaste, y cuántas semanas seguidas llevan jugando juntos."
            variante="contorno"
            alTocar={() => ir('/amigos')}
          />
        </div>
      </div>
    </Marco>
  );
}

function TarjetaJuego({
  titulo,
  dato,
  descripcion,
  variante,
  alTocar,
}: {
  titulo: string;
  dato: string;
  descripcion: string;
  variante: 'principal' | 'contorno';
  alTocar: () => void;
}) {
  return (
    <Tarjeta className="flex flex-col gap-2">
      {/* `min-w-0` on the title and `shrink-0` on the chip. Without
          them flex refuses to shrink the heading below its content
          and the chip is pushed past the card's padding — visible at
          any width where the card is narrow. */}
      <div className="flex items-baseline justify-between gap-2">
        <Texto estilo="cuerpo" como="h2" className="min-w-0 truncate font-marca font-extrabold">
          {titulo}
        </Texto>
        <span className="shrink-0">
          <Chip>{dato}</Chip>
        </span>
      </div>
      <Texto estilo="cuerpo" className="flex-1 text-texto-apagado">
        {descripcion}
      </Texto>
      <div className="mt-1">
        <Boton variante={variante} alTocar={alTocar} etiqueta={`Abrir: ${titulo}`}>
          Abrir
        </Boton>
      </div>
    </Tarjeta>
  );
}
