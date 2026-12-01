import { useState, type ReactNode } from 'react';
import { EmpujonDeAvisos } from '@/features/avisos/components/EmpujonDeAvisos';
import { Avatar, Aviso, Boton, Chip, EsqueletoLista, Tarjeta, Texto } from '@/shared/ui';
import {
  useAmigos,
  useBuscarJugadores,
  useMisDuelos,
  useModeracion,
  usePerfilDeDuelos,
} from '../hooks/useDuelos';
import { DialogoDenuncia } from './DialogoDenuncia';
import { FilaDeDuelo } from './FilaDeDuelo';
import { marcadorDicho } from '../model/marcador';
import { FilaDePersona } from './FilaDePersona';
import type { Duelo, PerfilDeDuelos } from '../api/esquemas';

/**
 * Duels: what is waiting, and how to start one.
 *
 * Opens on what needs an answer, not on a search box. A learner with
 * a pending challenge should see it before anything else; one with
 * none is the only one who needs the search.
 *
 * The hierarchy is this screen's whole argument. A duel the learner
 * can act on is a raised `Tarjeta`; one they are only waiting on is
 * `plana`. The flat list this replaced rendered both the same way,
 * so «te toca» was indistinguishable from «no hay nada que hacer» —
 * the one distinction the screen exists to draw.
 *
 * Ported from `movil/src/features/duelos/components/PantallaDuelos.tsx`.
 * The sections, their order and their copy are the app's. What is
 * new is the two-column layout from `lg`: the sections are
 * independent lists, and on a wide screen a single column of cards
 * 560px wide with nothing beside it wastes the only advantage a
 * browser has here.
 */
export function PantallaDuelos({
  onJugar,
  onVerPerfil,
}: {
  onJugar: (dueloId: string, contra: string, rivalId: string | null) => void;
  /** Opens a search result's profile before deciding anything. */
  onVerPerfil: (usuarioId: string) => void;
}) {
  const { perfil, cargando: cargandoPerfil } = usePerfilDeDuelos();
  const duelos = useMisDuelos();
  const moderacion = useModeracion();
  const amigos = useAmigos();
  /* Who is being reported, or null. Held here rather than in each row
     so only one dialog can be open. */
  const [denunciando, setDenunciando] = useState<{ id: string; alias: string } | null>(null);
  /* The search panel, folded away until asked for. The screen opens
     on what is waiting, and a text field above that is a question
     the learner with pending duels did not ask. */
  const [buscando, setBuscando] = useState(false);

  if (cargandoPerfil || duelos.cargando) {
    return <EsqueletoLista filas={4} />;
  }

  /* The gate comes first and explains itself. A learner who clicks
     «Retar» and gets an error has learned nothing; one who reads why
     can go fix it. */
  if (perfil && !perfil.visible) {
    return <Puerta perfil={perfil} />;
  }

  /* `enCurso` is two different situations and only one of them is a
     move: a round still to play, and a round already handed in. The
     count and the card hierarchy both follow this split. */
  const porJugar = duelos.enCurso.filter((d) => !d.miMarcador);
  const esperando = duelos.enCurso.filter((d) => d.miMarcador);
  const pendientes = duelos.porAceptar.length + porJugar.length;

  /* Nothing at all: no invitations, no rounds, no friends, nothing
     finished. Not an error — nobody has challenged them yet — so the
     search becomes the one thing to do rather than a footnote. */
  const vacio =
    duelos.porAceptar.length === 0 &&
    duelos.enCurso.length === 0 &&
    duelos.enviados.length === 0 &&
    duelos.terminados.length === 0 &&
    amigos.amigos.length === 0 &&
    amigos.porResponder.length === 0;

  return (
    <div className="flex flex-col gap-6">
      <div className="flex min-h-control items-center justify-between gap-3">
        <Texto estilo="titulo" como="h1">
          Duelos
        </Texto>
        {pendientes > 0 ? (
          <Chip tono="acento">
            {pendientes === 1 ? '1 por jugar' : `${pendientes} por jugar`}
          </Chip>
        ) : null}
      </div>

      {duelos.fallo ? (
        <Aviso mensaje="No pudimos cargar tus duelos" detalle={duelos.fallo.mensaje} />
      ) : null}

      {vacio && !duelos.fallo ? <Vacio /> : null}

      {/* One column that is capped at the reading measure, not two
          that are always there.

          A two-column grid was written first and the browser showed
          why it was wrong: with only «Terminados» to render, the
          left column was empty and the single card sat alone on the
          right, detached from the heading. A layout that only looks
          right when both halves are full is a layout that is wrong
          most of the time — a learner with one finished duel and
          nothing pending is the common case, not the edge.

          So the sections stack. The cap used to be written here as
          `max-w-lectura` inside a frame opened to 1100px, which left
          560px of content with 24px of space on its left and 516px
          on its right — the page looked crooked because it was.
          `Marco forma="lectura"` caps it now, centred, and this
          element just stacks. */}
      <div className="flex flex-col gap-6">
        <div className="flex flex-col gap-6">
          {duelos.porAceptar.length > 0 ? (
            <Seccion rotulo="Te están esperando">
              {duelos.porAceptar.map((d) => (
                <Invitacion
                  key={d.id}
                  duelo={d}
                  respondiendo={duelos.respondiendo}
                  onAceptar={() => {
                    void duelos.aceptar(d.id).then(() => {
                      onJugar(d.id, d.contra?.alias ?? 'tu rival', d.contra?.id ?? null);
                    });
                  }}
                  onRechazar={() => void duelos.rechazar(d.id)}
                  onDenunciar={
                    d.contra
                      ? () =>
                          setDenunciando({
                            id: d.contra!.id,
                            alias: d.contra!.alias ?? 'esta persona',
                          })
                      : undefined
                  }
                  onBloquear={d.contra ? () => void moderacion.bloquear(d.contra!.id) : undefined}
                />
              ))}
            </Seccion>
          ) : null}

          {/* The signpost, where a notification would have obvious
              use: these are duels somebody else is waiting on, and
              they expire. It points at Ajustes rather than asking
              here — the browser allows one prompt ever and it is
              spent at the switch, not at a line of text. */}
          {porJugar.length > 0 ? (
            <EmpujonDeAvisos
              tipo="duelos"
              texto="Los duelos vencen."
            />
          ) : null}

          {porJugar.length > 0 ? (
            <Seccion rotulo="Te toca">
              {porJugar.map((d) => (
                <FilaDeDuelo
                  key={d.id}
                  duelo={d}
                  apoyo="5 preguntas. Juega cuando puedas."
                  accion={
                    <Boton
                      ancho={false}
                      etiqueta={`Jugar contra ${d.contra?.alias ?? 'tu rival'}`}
                      alTocar={() =>
                        onJugar(d.id, d.contra?.alias ?? 'tu rival', d.contra?.id ?? null)
                      }
                    >
                      Jugar
                    </Boton>
                  }
                />
              ))}
            </Seccion>
          ) : null}

          {amigos.porResponder.length > 0 ? (
            <Seccion rotulo="Te quieren agregar">
              {amigos.porResponder.map((a) => (
                <FilaDePersona
                  key={a.id}
                  nombre={a.amigo.alias ?? 'Alguien'}
                  figura={a.amigo.avatar}
                  color={a.amigo.avatarColor}
                >
                  <Boton
                    variante="plano"
                    ancho={false}
                    etiqueta={`Aceptar a ${a.amigo.alias ?? 'esta persona'}`}
                    deshabilitado={amigos.respondiendo}
                    alTocar={() => void amigos.responder({ id: a.id, acepta: true })}
                  >
                    Aceptar
                  </Boton>
                  <Boton
                    variante="plano"
                    ancho={false}
                    etiqueta={`Rechazar a ${a.amigo.alias ?? 'esta persona'}`}
                    deshabilitado={amigos.respondiendo}
                    alTocar={() => void amigos.responder({ id: a.id, acepta: false })}
                  >
                    No
                  </Boton>
                </FilaDePersona>
              ))}
            </Seccion>
          ) : null}

          {/* Friends above the search box, because the common case is
              duelling the same three classmates. Typing an alias
              every time is friction with no purpose. */}
          {amigos.amigos.length > 0 ? (
            <Seccion rotulo="Tus amigos">
              {/* Why the challenge did not happen.

                  The third copy of the same bug. `/amigos` and
                  `/jugador/:id` threw the rejection away with
                  `.then(ok, () => undefined)`; here it was the bare
                  `void` on `duelos.retar(...)`, which does the same
                  thing with fewer characters. The search box below
                  already rendered this failure — these buttons, the
                  ones a learner actually uses, did not.

                  The server has six reasons to refuse and writes a
                  sentence for each. The comment at the top of this
                  file says a learner «who reads why can go fix it»;
                  these buttons were the exception to that. */}
              {duelos.falloAlRetar ? (
                <Aviso
                  mensaje={duelos.falloAlRetar.mensaje}
                  detalle={duelos.falloAlRetar.detalle}
                />
              ) : null}
              {amigos.amigos.map((a) => (
                <FilaDePersona
                  key={a.id}
                  nombre={a.amigo.alias ?? 'Rival'}
                  figura={a.amigo.avatar}
                  color={a.amigo.avatarColor}
                  alAbrir={() => onVerPerfil(a.amigo.id)}
                >
                  <Boton
                    variante="plano"
                    ancho={false}
                    etiqueta={`Retar a ${a.amigo.alias ?? 'tu amigo'}`}
                    deshabilitado={duelos.retando}
                    alTocar={() => void duelos.retar(a.amigo.id)}
                  >
                    Retar
                  </Boton>
                </FilaDePersona>
              ))}
            </Seccion>
          ) : null}
        </div>

        <div className="flex flex-col gap-6">
          {/* The news, under what needs doing. Never beside it: see
              the layout note above. */}
          {esperando.length > 0 ? (
            <Seccion rotulo="Esperando">
              {esperando.map((d) => (
                <FilaDeDuelo
                  key={d.id}
                  duelo={d}
                  plana
                  apoyo={`Respondiste. Falta ${d.contra?.alias ?? 'tu rival'}.`}
                />
              ))}
            </Seccion>
          ) : null}

          {duelos.enviados.length > 0 ? (
            <Seccion rotulo="Retos que enviaste">
              {duelos.enviados.map((d) => (
                <FilaDeDuelo key={d.id} duelo={d} plana apoyo="Sin responder todavía" />
              ))}
            </Seccion>
          ) : null}

          {duelos.terminados.length > 0 ? (
            <Seccion rotulo="Terminados">
              {duelos.terminados.map((d) => (
                <FilaDeDuelo
                  key={d.id}
                  duelo={d}
                  plana
                  apoyo={marcadorDicho(d)}
                  accion={
                    /* Green only when this learner won: a duel won is
                       the one thing on this list that was earned. A
                       tie says so in words, because a neutral «3–3»
                       leaves the reader to work out what happened. */
                    <Chip tono={d.gane ? 'ganado' : 'neutro'}>
                      {d.gane === null ? 'Empate' : d.gane ? 'Ganaste' : 'Perdiste'}
                    </Chip>
                  }
                />
              ))}
            </Seccion>
          ) : null}
        </div>
      </div>

      {/* The search, and the only `principal` on the screen when there
          is nothing waiting. With duels pending it stays `contorno`:
          the answer then is the «Jugar» inside a card above, and a
          second filled button would make neither of them the
          answer. */}
      {/* No cap of its own any more. This used to read «held to the
          same measure as the sections above», because the frame was
          opened to 1100px and a button stretched to that over cards
          stopping at 560 looked like a different page. The frame is
          `lectura` now, so the measure is the same for everything
          here without anybody re-stating it. */}
      <div className="flex flex-col gap-6">
        {buscando ? (
          <Buscador
            onRetar={duelos.retar}
            retando={duelos.retando}
            fallo={duelos.falloAlRetar}
            onAgregar={amigos.pedir}
            agregando={amigos.pidiendo}
            onVerPerfil={onVerPerfil}
          />
        ) : (
          <Boton
            ancho={false}
            variante={vacio ? 'principal' : 'contorno'}
            alTocar={() => setBuscando(true)}
          >
            Buscar a alguien
          </Boton>
        )}
      </div>

      {denunciando ? (
        <DialogoDenuncia
          jugadorId={denunciando.id}
          alias={denunciando.alias}
          onCerrar={() => setDenunciando(null)}
        />
      ) : null}
    </div>
  );
}

/**
 * Nobody has challenged them yet.
 *
 * Not an error, and not written as one: it says what to do next
 * rather than reporting a lack.
 */
function Vacio() {
  return (
    <div className="flex flex-col items-center gap-1.5 py-6">
      <Texto estilo="pregunta" className="text-center">
        Todavía nadie te ha retado
      </Texto>
      <Texto estilo="apoyo" className="max-w-lectura text-center">
        Busca a un compañero por su nombre en la app. Los dos resuelven las mismas 5 preguntas
        cuando puedan.
      </Texto>
    </div>
  );
}

/**
 * What stands between a learner and duels, said plainly.
 *
 * Two different reasons, and they are not interchangeable: one needs
 * a guardian's authorisation, the other needs a name. Telling
 * someone «no puedes retar» without which one would leave them
 * stuck.
 */
function Puerta({
  perfil,
}: {
  /* Only the two fields it reads, rather than the whole profile.
     `PerfilDeDuelos` has `progresoPublico` as a Zod output — always
     present after parsing, optional on the way in — and demanding
     the full type here made a gate that shows one of two sentences
     depend on a field it never looks at. */
  perfil: { alias: string | null; tutorAutorizoEn: string | null };
}) {
  const faltaAutorizacion = perfil.tutorAutorizoEn === null;

  return (
    <div className="flex flex-col gap-5">
      <Texto estilo="titulo" como="h1">
        Duelos
      </Texto>
      <Texto estilo="cuerpo">
        Reta a un compañero: los dos resuelven las mismas 5 preguntas cuando puedan. Gana quien
        acierte más.
      </Texto>

      {faltaAutorizacion ? (
        <Aviso
          tono="aviso"
          mensaje="Falta la autorización de tu acudiente"
          detalle="Para que otros te encuentren y tú puedas retarlos, tu papá, mamá o acudiente tiene que autorizarlo. Todo lo demás de la app funciona sin esto."
        />
      ) : (
        <Aviso
          tono="aviso"
          mensaje="Escoge un nombre"
          detalle="Es el nombre con el que tus compañeros te encuentran. No uses tu nombre completo."
        />
      )}

      <Boton a="/privacidad" ancho={false}>
        {faltaAutorizacion ? 'Ir a autorizar' : 'Escoger nombre'}
      </Boton>
    </div>
  );
}

/** Finding someone to challenge. */
function Buscador({
  onRetar,
  retando,
  fallo,
  onAgregar,
  agregando,
  onVerPerfil,
}: {
  onRetar: (rivalId: string) => Promise<unknown>;
  retando: boolean;
  fallo: { mensaje: string } | null;
  onAgregar: (usuarioId: string) => Promise<unknown>;
  agregando: boolean;
  onVerPerfil: (usuarioId: string) => void;
}) {
  const busqueda = useBuscarJugadores();
  const [retado, setRetado] = useState<string | null>(null);
  const [agregado, setAgregado] = useState<string | null>(null);

  return (
    <Seccion rotulo="Buscar a alguien">
      <label className="flex flex-col gap-2">
        <span className="sr-only">Nombre de tu compañero</span>
        <input
          type="search"
          value={busqueda.termino}
          onChange={(e) => busqueda.setTermino(e.target.value)}
          placeholder="Nombre de tu compañero"
          autoCapitalize="none"
          autoCorrect="off"
          spellCheck={false}
          className="min-h-boton w-full rounded-medio border-[1.5px] border-borde-control bg-capa px-4 text-[15px] text-texto focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-foco focus-visible:ring-offset-2 focus-visible:ring-offset-fondo"
        />
      </label>

      {fallo ? <Aviso mensaje={fallo.mensaje} /> : null}

      {busqueda.termino.trim().length >= 2 &&
      busqueda.resultados.length === 0 &&
      !busqueda.buscando ? (
        <Texto estilo="apoyo">Nadie con ese nombre. Pregúntale cómo se llama en la app.</Texto>
      ) : null}

      {busqueda.resultados.map((j) => (
        <FilaDePersona
          key={j.id}
          nombre={j.alias ?? 'Rival'}
          descripcion={j.descripcion}
          figura={j.avatar}
          color={j.avatarColor}
          alAbrir={() => onVerPerfil(j.id)}
        >
          {/* Adding is offered beside challenging, because after one
              duel with someone you will want the second without
              typing their name again. */}
          {agregado === j.id ? (
            <Chip>Pedido</Chip>
          ) : (
            <Boton
              variante="plano"
              ancho={false}
              etiqueta={`Agregar a ${j.alias ?? 'esta persona'}`}
              deshabilitado={agregando}
              alTocar={() => {
                void onAgregar(j.id).then(
                  () => setAgregado(j.id),
                  () => undefined,
                );
              }}
            >
              Agregar
            </Boton>
          )}

          {retado === j.id ? (
            <Chip tono="ganado">Reto enviado</Chip>
          ) : (
            <Boton
              variante="plano"
              ancho={false}
              etiqueta={`Retar a ${j.alias ?? 'esta persona'}`}
              deshabilitado={retando}
              alTocar={() => {
                void onRetar(j.id).then(
                  () => setRetado(j.id),
                  () => undefined,
                );
              }}
            >
              Retar
            </Boton>
          )}
        </FilaDePersona>
      ))}
    </Seccion>
  );
}

function Seccion({ rotulo, children }: { rotulo: string; children: ReactNode }) {
  return (
    <section className="flex flex-col gap-2.5">
      <Texto estilo="rotulo" como="h2">
        {rotulo}
      </Texto>
      {children}
    </section>
  );
}

/**
 * An invitation, with the two ways out of it.
 *
 * Blocking and reporting are here and not only in settings. An
 * unwanted challenge is where harassment actually arrives, and a
 * report button a learner has to go hunting for in a settings screen
 * is one they will not find at the moment they need it.
 */
function Invitacion({
  duelo,
  respondiendo,
  onAceptar,
  onRechazar,
  onBloquear,
  onDenunciar,
}: {
  duelo: Duelo;
  respondiendo: boolean;
  onAceptar: () => void;
  onRechazar: () => void;
  onBloquear?: () => void;
  onDenunciar?: () => void;
}) {
  const nombre = duelo.contra?.alias ?? 'Alguien';

  return (
    <Tarjeta className="flex flex-col gap-3">
      <div className="flex items-center gap-3">
        <Avatar nombre={nombre} figura={duelo.contra?.avatar} color={duelo.contra?.avatarColor} />
        <div className="flex min-w-0 flex-col gap-0.5">
          <span className="truncate text-[14px] font-semibold text-texto">{nombre} te retó</span>
          <Texto estilo="apoyo">5 preguntas. Juega cuando puedas.</Texto>
        </div>
      </div>

      <div className="flex gap-2">
        <div className="flex-1">
          <Boton deshabilitado={respondiendo} alTocar={onAceptar}>
            Aceptar
          </Boton>
        </div>
        <div className="flex-1">
          <Boton variante="contorno" deshabilitado={respondiendo} alTocar={onRechazar}>
            No, gracias
          </Boton>
        </div>
      </div>

      {onBloquear || onDenunciar ? (
        <div className="flex gap-5">
          {onBloquear ? (
            <Boton variante="plano" tamano="compacto" ancho={false} alTocar={onBloquear}>
              Bloquear
            </Boton>
          ) : null}
          {onDenunciar ? (
            <Boton variante="plano" tamano="compacto" ancho={false} alTocar={onDenunciar}>
              Denunciar
            </Boton>
          ) : null}
        </div>
      ) : null}
    </Tarjeta>
  );
}
