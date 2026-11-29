import {
  Avatar,
  Aviso,
  BarraRespuesta,
  Boton,
  Chip,
  Cifra,
  Contexto,
  EsqueletoLista,
  Opcion,
  Progreso,
  Tarjeta,
  Texto,
} from '@/shared/ui';
import { NOMBRE_AREA } from '@/shared/model/icfes';
import { useRondaDeDuelo } from '../hooks/useRondaDeDuelo';
import { veredictoDeDuelo } from '../model/veredicto';
import type { MarcaDelRival, ResultadoDuelo } from '../api/esquemas';
import {
  estadoDelReloj,
  lineaDeMarca,
  loQueHaceFalta,
  reloj,
  type EstadoDelReloj,
} from '../model/presion';

/**
 * How the clock looks at each pace.
 *
 * Amber and not red for slow: running long on a question is the data
 * that feeds the weakness profile, not an offence, and the palette
 * already says so — `fallo` is amber in this design for the same
 * reason.
 */
const TONO_DEL_RELOJ: Record<EstadoDelReloj, 'neutro' | 'ganado' | 'fallo'> = {
  comodo: 'ganado',
  justo: 'neutro',
  lento: 'fallo',
};

/**
 * Playing a duel.
 *
 * Deliberately unlike training: no right answer, no explanation, no
 * colour after a click. Both players are scored on these questions,
 * so telling the first one whether they were right would hand them
 * nothing and telling them *why* would be grading a duel that is not
 * over. `un-solo-patron-de-respuesta.test.ts` in the app pins this,
 * and the port keeps it: `'correcta'` and `'fallada'` must not
 * appear in this file.
 *
 * The explanation is worth having, which is why the result screen
 * points back at Repaso rather than dropping it.
 *
 * The top row names the opponent rather than the subject. On every
 * other answering screen that slot is a subject label, but here the
 * person on the other side is the reason the learner opened it.
 */
export function PantallaRondaDeDuelo({
  dueloId,
  contra,
  onSalir,
  onRevancha,
  retando = false,
}: {
  dueloId: string;
  contra: string;
  onSalir: () => void;
  /** Challenge the same person again, from the result screen. */
  onRevancha?: () => void;
  retando?: boolean;
}) {
  const ronda = useRondaDeDuelo(dueloId);

  if (ronda.cargando) {
    return (
      <div className="flex flex-col gap-4">
        <Texto estilo="rotulo">Duelo contra {contra}</Texto>
        <EsqueletoLista filas={4} />
      </div>
    );
  }

  if (ronda.fallo) {
    return (
      <div className="flex flex-col gap-4">
        <Aviso mensaje="No pudimos abrir el duelo" detalle={ronda.fallo.mensaje} />
        <Boton variante="contorno" ancho={false} alTocar={onSalir}>
          Volver
        </Boton>
      </div>
    );
  }

  if (ronda.entrega) {
    return (
      <Marcador
        entrega={ronda.entrega}
        contra={contra}
        onSalir={onSalir}
        onRevancha={onRevancha}
        retando={retando}
      />
    );
  }

  if (!ronda.pregunta) {
    return (
      /* Not an `Aviso`: that component is for errors, and using it
         here painted a finished round amber with a «VER DETALLE»
         toggle over it. Nothing went wrong — the learner answered
         five questions. */
      <div className="flex flex-col gap-5">
        <div className="flex flex-col gap-2">
          <Texto estilo="titulo" className="text-center">
            Listo para entregar
          </Texto>
          <Texto estilo="cuerpo" className="mx-auto max-w-lectura text-center">
            {ronda.sinResponder > 0
              ? `Dejaste ${ronda.sinResponder} sin responder. En un duelo adivinar siempre es mejor que dejar en blanco.`
              : `Respondiste las ${ronda.total}. Ahora falta ${contra}.`}
          </Texto>
        </div>

        {ronda.falloAlEntregar ? (
          <Aviso mensaje="No pudimos entregar" detalle={ronda.falloAlEntregar.mensaje} />
        ) : null}

        <BarraRespuesta>
          <Boton
            alTocar={() => void ronda.entregar()}
            cargando={ronda.entregando}
            deshabilitado={ronda.entregando}
          >
            Entregar
          </Boton>
        </BarraRespuesta>
      </div>
    );
  }

  const estadoReloj = estadoDelReloj({
    segundos: ronda.segundos,
    respondidas: ronda.respondidas,
    deCuantas: ronda.total,
  });

  const letras = Object.keys(ronda.pregunta.opciones).sort();
  /* First name only. The row sits beside two chips, and a long alias
     wraps it onto two lines. */
  const primerNombre = contra.trim().split(/\s+/)[0] ?? contra;

  return (
    <div className="flex flex-col gap-5">
      <div className="flex min-h-[30px] items-center justify-between gap-3">
        <div className="flex min-w-0 flex-1 items-center gap-2.5">
          <Avatar nombre={contra} tamano="chico" />
          <span className="truncate text-[13px] font-semibold text-texto">{primerNombre}</span>
        </div>
        <div className="flex shrink-0 items-center gap-2">
          {/* The clock. Not a countdown: a duel has no time limit,
              and a learner cut off mid-question would lose to a clock
              instead of to a rival — the asynchronous duel exists
              precisely so an interruption costs nothing. What this
              shows is pace against the exam's own 64 seconds a
              question. */}
          <Chip tono={TONO_DEL_RELOJ[estadoReloj]}>{reloj(ronda.segundos)}</Chip>
          <Chip tono="acento">
            {ronda.numero} de {ronda.total}
          </Chip>
        </div>
      </div>

      {/* The mark to beat, which is the whole point of this screen.
          The round used to be played in silence: a learner answered
          five questions and only found out at the end that they had
          been racing anybody. The score was already on the server
          when the round opened. */}
      <BarraDePresion
        marca={ronda.marca}
        contra={primerNombre}
        sonidoActivo={ronda.sonidoActivo}
        alternarSonido={ronda.alternarSonido}
      />

      {/* No surcharge in a duel: both players get the same five, and
          failing does not add any. */}
      <Progreso
        hechas={ronda.numero - 1}
        total={ronda.total}
        dicho={`Pregunta ${ronda.numero} de ${ronda.total}, ${NOMBRE_AREA[ronda.pregunta.area]}`}
      />

      {ronda.pregunta.contexto ? <Contexto>{ronda.pregunta.contexto}</Contexto> : null}

      <Texto estilo="pregunta">{ronda.pregunta.pregunta}</Texto>

      <div className="flex flex-col gap-2.5">
        {letras.map((letra) => (
          <Opcion
            key={letra}
            letra={letra}
            /* Only 'elegida' or 'pendiente'. A duel never says
               whether the choice was right: the other player has not
               answered yet, and the score is settled on the
               server. */
            estado={ronda.eleccion === letra ? 'elegida' : 'pendiente'}
            alTocar={() => ronda.elegir(letra)}
          >
            {ronda.pregunta!.opciones[letra] ?? ''}
          </Opcion>
        ))}
      </div>

      <Texto estilo="apoyo" className="text-center">
        Nadie ve tus respuestas hasta que ambos entreguen.
      </Texto>

      {/* Not disabled when nothing is chosen. A learner who cannot
          answer should be able to move on; guessing is encouraged on
          the summary, not forced here. */}
      <BarraRespuesta>
        <Boton alTocar={ronda.siguiente}>{ronda.esUltima ? 'Terminar' : 'Siguiente'}</Boton>
      </BarraRespuesta>
    </div>
  );
}

/**
 * What is at stake, above the question.
 *
 * Two lines and never one. «Camilo hizo 3 de 5 en 1:35» is what
 * happened; «con 4 aciertos le ganas» is what to do about it, and a
 * single sentence carrying both gets read as neither.
 *
 * Whoever opens the duel first sees that nobody has played yet,
 * which is the honest version of an empty mark. A «0 de 5» there
 * would read as the rival having failed.
 *
 * The sound toggle lives here rather than in a settings screen. This
 * is the screen that makes noise, and a learner who needs it off is
 * in a classroom right now — a switch they have to go hunting for is
 * one they will not find, and the app gets closed instead.
 */
function BarraDePresion({
  marca,
  contra,
  sonidoActivo,
  alternarSonido,
}: {
  marca: MarcaDelRival | null;
  contra: string;
  sonidoActivo: boolean;
  alternarSonido: () => void;
}) {
  const instruccion = loQueHaceFalta(marca);

  return (
    <Tarjeta variante={marca ? 'acento' : 'plana'} className="flex flex-col gap-1.5">
      <div className="flex items-start justify-between gap-3">
        <div className="flex flex-1 flex-col gap-1">
          <Texto
            estilo="cuerpo"
            className={`font-semibold ${marca ? 'text-acento-texto' : ''}`}
          >
            {lineaDeMarca(marca, contra)}
          </Texto>
          {instruccion ? <Texto estilo="apoyo">{instruccion}</Texto> : null}
        </div>

        <button
          type="button"
          onClick={alternarSonido}
          /* A real switch, which React Native has to fake with a
             role on a Pressable. `aria-checked` is what a screen
             reader reads out as «activado»/«desactivado». */
          role="switch"
          aria-checked={sonidoActivo}
          aria-label={sonidoActivo ? 'Apagar el sonido' : 'Encender el sonido'}
          /* 44px of target around a small glyph: the minimum a thumb
             can hit, and what this design system enforces
             elsewhere. */
          className="flex h-control w-control shrink-0 items-center justify-center rounded-chico focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-foco focus-visible:ring-offset-2 focus-visible:ring-offset-capa"
        >
          <span aria-hidden="true" className="text-[18px]">
            {sonidoActivo ? '🔊' : '🔇'}
          </span>
        </button>
      </div>
    </Tarjeta>
  );
}

/** The result, once this player has handed in. */
function Marcador({
  entrega,
  contra,
  onSalir,
  onRevancha,
  retando,
}: {
  entrega: {
    miMarcador: ResultadoDuelo;
    delOtro?: ResultadoDuelo;
    esperandoAlOtro?: boolean;
    gane?: boolean;
    empate?: boolean;
  };
  contra: string;
  onSalir: () => void;
  onRevancha?: () => void;
  retando?: boolean;
}) {
  const segundos = Math.round(entrega.miMarcador.segundos);

  if (entrega.esperandoAlOtro || !entrega.delOtro) {
    return (
      <div className="flex flex-col gap-5">
        <Texto estilo="rotulo">Entregado</Texto>

        {/* The figure stays in `neutro`. Nothing has been won yet —
            the rival has not played — and green here would spend the
            one signal the palette has on a result that does not
            exist. */}
        <Tarjeta className="flex flex-col items-center gap-1.5">
          <Cifra valor={entrega.miMarcador.aciertos} unidad="de 5" />
          <Texto estilo="apoyo" className="text-center">
            {contra} todavía no juega su ronda. Te avisamos cuando termine.
          </Texto>
        </Tarjeta>

        <Tarjeta variante="plana" className="flex flex-col gap-2.5">
          <Texto estilo="rotulo">Lo que quedó anotado</Texto>
          <div className="flex flex-wrap gap-2">
            <Chip>{entrega.miMarcador.aciertos} de 5</Chip>
            <Chip>{segundos} s</Chip>
          </div>
        </Tarjeta>

        <BarraRespuesta>
          <Boton ancho={false} alTocar={onSalir}>
            Listo
          </Boton>
        </BarraRespuesta>
      </div>
    );
  }

  const mios = entrega.miMarcador.aciertos;
  const suyos = entrega.delOtro.aciertos;

  /* The verdict is decided in `model/veredicto.ts`, which a test
     runs. The browser found this screen saying «camiloweb te ganó»
     over «0 contra 0» with nothing explaining the tiebreak, and a
     decision that lives inside JSX cannot be exercised by
     anything. */
  const veredicto = veredictoDeDuelo({
    contra,
    mios,
    suyos,
    misSegundos: entrega.miMarcador.segundos,
    susSegundos: entrega.delOtro.segundos,
    gane: entrega.gane,
    empate: entrega.empate,
  });

  return (
    <div className="flex flex-col gap-5">
      <Texto estilo="rotulo">Terminó</Texto>

      {/* Green only when the duel was won. A loss and a tie leave the
          figure in `neutro`: the colour means «you earned this», and
          spending it on a result that was not earned is how it stops
          meaning anything. */}
      <Tarjeta className="flex flex-col items-center gap-1.5">
        <Cifra valor={mios} unidad={`contra ${suyos}`} tono={veredicto.ganado ? 'ganado' : 'neutro'} />
        <Texto estilo="apoyo" className="text-center">
          {veredicto.dicho}
        </Texto>
        {veredicto.porTiempo ? (
          <Texto estilo="apoyo" className="text-center">
            {veredicto.porTiempo}
          </Texto>
        ) : null}
      </Tarjeta>

      <Tarjeta variante="plana" className="flex flex-col gap-2.5">
        <Texto estilo="rotulo">Lo que quedó anotado</Texto>
        <div className="flex flex-wrap gap-2">
          <Chip tono={veredicto.ganado ? 'ganado' : 'neutro'}>
            {mios} a {suyos}
          </Chip>
          {/* The server sends a total and a time, not which questions
              were missed, so there is no topic to name here. When
              `entregarDuelo` starts returning the per-question
              result, the missed topic belongs in this row as a
              `fallo` chip. */}
          {mios < 5 ? <Chip tono="fallo">{5 - mios} sin acertar</Chip> : null}
          <Chip>{segundos} s</Chip>
        </div>
      </Tarjeta>

      {/* The duel gave no explanations on purpose. This is where they
          are, so a lost duel turns into something to study. */}
      <Texto estilo="apoyo" className="text-center">
        Lo que fallaste aquí queda en Repaso, con la explicación.
      </Texto>

      {/* Right here, while the result is still on screen. Having to
          go back, find the alias and search for it again is how a
          rematch stops happening — and the rematch is the whole point
          of a duel with someone you know. */}
      <BarraRespuesta>
        {onRevancha ? (
          <Boton ancho={false} alTocar={onRevancha} cargando={retando} deshabilitado={retando}>
            Revancha
          </Boton>
        ) : null}
        <Boton ancho={false} variante={onRevancha ? 'plano' : 'principal'} alTocar={onSalir}>
          Volver
        </Boton>
      </BarraRespuesta>
    </div>
  );
}
