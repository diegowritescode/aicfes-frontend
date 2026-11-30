import {
  Avatar,
  Aviso,
  Boton,
  Cifra,
  EsqueletoLista,
  Progreso,
  Tarjeta,
  Texto,
} from '@/shared/ui';
import { NOMBRE_AREA } from '@/shared/model/icfes';
import type { PerfilPublico } from '../api/esquemas';
import { usePerfilDeAmigo, usePerfilPublico } from '../hooks/useDuelos';
import { desdeCuando } from '../model/fechas';

/**
 * Somebody else, in full.
 *
 * What this replaced in the app showed an alias and one line of
 * description. That is a business card, not a profile, and it gave a
 * learner no way to answer the question they open a profile to
 * answer: is this person worth duelling, and are they who I think
 * they are.
 *
 * It shows the level, the streak, the subjects and the achievements
 * — when that learner shares them. Three separate rules decide, all
 * of them on the server:
 *
 *   - A friend always sees everything, because accepting a request
 *     is consent given to a named person.
 *   - A stranger sees the numbers only if this learner turned
 *     «mostrar mi progreso» on, which is off by default.
 *   - Nobody ever sees the email, the plan or when the account was
 *     last awake.
 *
 * **The screen never decides any of that.** It renders what arrived,
 * and `progresoOculto` tells it whether an absent `progreso` means
 * «they keep this private» or «this failed to load» — two states
 * that look identical and must not read the same.
 *
 * Ported from `movil/src/features/duelos/components/PantallaPerfil.tsx`.
 * The app composes three shared components the web does not have yet
 * — `CabeceraDePerfil`, `TiraDeCifras`, `FilaMateria`. Rather than
 * port three components to use each once, this builds the same three
 * shapes from `Avatar`, `Cifra` and `Progreso`, which the web
 * already has. If a second screen needs any of them, that is when
 * they become components.
 */
export function PantallaPerfil({
  usuarioId,
  /* Passed in rather than imported, because sending a request, going
     to a duel and reporting all belong to screens that already own
     those mutations. A profile that could itself mutate a friendship
     would be a second place where that logic lives. */
  alPedirAmistad,
  pidiendoAmistad = false,
  alRetar,
  alDenunciar,
}: {
  usuarioId: string;
  alPedirAmistad?: (id: string) => void;
  pidiendoAmistad?: boolean;
  alRetar?: (id: string) => void;
  alDenunciar?: (perfil: { id: string; alias: string | null }) => void;
}) {
  const { perfil, cargando, fallo } = usePerfilPublico(usuarioId);
  /* The weeks-in-a-row streak between these two, which only the
     friend endpoint computes. Fetched only once the public profile
     says they are friends, so a stranger's profile never fires a
     request the server would refuse. */
  const esAmigo = perfil?.relacion === 'amigos';
  const amistad = usePerfilDeAmigo(esAmigo ? usuarioId : null);

  if (cargando && !perfil) return <EsqueletoLista filas={3} />;
  if (fallo && !perfil) return <Aviso mensaje={fallo.mensaje} detalle={fallo.detalle} />;
  if (!perfil) return null;

  return (
    <Cuerpo
      perfil={perfil}
      juntos={amistad.perfil?.racha ?? null}
      alPedirAmistad={alPedirAmistad}
      pidiendoAmistad={pidiendoAmistad}
      alRetar={alRetar}
      alDenunciar={alDenunciar}
    />
  );
}

function Cuerpo({
  perfil,
  juntos,
  alPedirAmistad,
  pidiendoAmistad,
  alRetar,
  alDenunciar,
}: {
  perfil: PerfilPublico;
  juntos: { semanas: number; duelos: number; estaSemanaYa: boolean } | null;
  alPedirAmistad?: (id: string) => void;
  pidiendoAmistad: boolean;
  alRetar?: (id: string) => void;
  alDenunciar?: (perfil: { id: string; alias: string | null }) => void;
}) {
  const esAmigo = perfil.relacion === 'amigos';
  const nombre = perfil.alias ?? 'Alguien';

  return (
    <div className="flex flex-col gap-5">
      {/* The header. No click on the avatar: this is somebody else's,
          and a clickable one would promise an edit that is not
          theirs to make. */}
      <Tarjeta className="flex flex-col items-center gap-3 py-5 text-center">
        <Avatar
          nombre={nombre}
          tamano="grande"
          figura={perfil.avatar}
          color={perfil.avatarColor}
        />
        <Texto estilo="titulo" como="h1">
          {nombre}
        </Texto>
        {perfil.descripcion ? <Texto estilo="apoyo">{perfil.descripcion}</Texto> : null}
        {esAmigo && perfil.amigosDesde ? (
          <Texto estilo="apoyo">Amigos desde {desdeCuando(perfil.amigosDesde)}</Texto>
        ) : null}
        <AccionPrincipal
          perfil={perfil}
          alPedirAmistad={alPedirAmistad}
          pidiendoAmistad={pidiendoAmistad}
          alRetar={alRetar}
        />
      </Tarjeta>

      {/* The three figures, when they travel. Level and streak are
          what one learner compares themselves against; the subjects
          below are the detail behind them. */}
      {perfil.progreso ? (
        <Tarjeta>
          <div className="flex justify-between gap-3">
            <Cifra valor={perfil.progreso.nivel} unidad="Nivel" />
            <Cifra valor={perfil.progreso.racha} unidad="Racha" />
            <Cifra valor={perfil.progreso.logros.length} unidad="Logros" />
          </div>
        </Tarjeta>
      ) : null}

      {/* Said out loud rather than rendered as a gap. An empty
          profile reads as a broken one, and the learner looking at
          it would blame the app instead of understanding that this
          is a choice the other person made. */}
      {perfil.progresoOculto ? (
        <Tarjeta variante="plana" className="flex flex-col gap-1">
          <Texto estilo="cuerpo" className="font-semibold">
            No comparte su progreso
          </Texto>
          <Texto estilo="apoyo">
            {nombre} decidió que su nivel y sus materias sean privados. Si llegan a ser amigos,
            los vas a ver.
          </Texto>
        </Tarjeta>
      ) : null}

      {/* Friends only. The head-to-head appears once they have
          actually played — a 0-0 record on a new friendship is noise
          — but the weekly streak card shows even at zero, because
          «todavía no han jugado juntos» is an invitation and an
          absent card is not. */}
      {esAmigo ? (
        <section className="flex flex-col gap-3">
          <Texto estilo="rotulo" como="h2">
            Entre los dos
          </Texto>

          {perfil.caraACara && perfil.caraACara.jugados > 0 ? (
            <Tarjeta>
              <div className="flex justify-between gap-3">
                <Cifra valor={perfil.caraACara.ganados} unidad="Ganados" />
                <Cifra valor={perfil.caraACara.perdidos} unidad="Perdidos" />
                {/* Shown always, including at zero: «ganados +
                    perdidos» not adding up to «jugados» is the kind
                    of thing a 16-year-old notices and distrusts. */}
                <Cifra valor={perfil.caraACara.empatados} unidad="Empates" />
              </div>
            </Tarjeta>
          ) : null}

          {juntos ? (
            <Tarjeta variante="plana" className="flex flex-col gap-1">
              {juntos.semanas > 0 ? (
                <>
                  <Texto estilo="cuerpo" className="font-semibold">
                    {juntos.semanas} {juntos.semanas === 1 ? 'semana' : 'semanas'} seguidas
                    jugando
                  </Texto>
                  {/* Said plainly rather than with a warning colour:
                      the streak has a week of grace, so «falta esta
                      semana» is information, not an alarm. */}
                  {!juntos.estaSemanaYa ? (
                    <Texto estilo="apoyo">Esta semana todavía no han jugado.</Texto>
                  ) : null}
                </>
              ) : (
                <Texto estilo="apoyo">
                  {juntos.duelos > 0
                    ? 'La racha se cortó. Un duelo esta semana la empieza otra vez.'
                    : 'Todavía no han jugado un duelo juntos.'}
                </Texto>
              )}
            </Tarjeta>
          ) : null}
        </section>
      ) : null}

      {perfil.progreso && perfil.progreso.areas.length > 0 ? (
        <section className="flex flex-col gap-3">
          <Texto estilo="rotulo" como="h2">
            Sus materias
          </Texto>
          <Tarjeta className="flex flex-col gap-[14px]">
            {perfil.progreso.areas.map((a) => {
              const porcentaje = Math.round(a.accuracy);
              const aciertos = Math.round((a.accuracy / 100) * a.questions);
              return (
                <div key={a.area} className="flex flex-col gap-1.5">
                  <div className="flex items-baseline justify-between gap-2">
                    <Texto estilo="cuerpo">{NOMBRE_AREA[a.area]}</Texto>
                    <Texto estilo="apoyo">{porcentaje}%</Texto>
                  </div>
                  {/* A plain bar, not `Progreso`.

                      `Progreso` is the exam's component: its label
                      reads «31 de 100» and means questions answered
                      out of a total. It was being handed a
                      percentage as `hechas` and a literal 100 as
                      `total`, so a learner with 52 questions
                      answered read «31 de 100» — a denominator this
                      screen invented. The real count is below the
                      bar now and says what it counts. */}
                  <div
                    className="h-1.5 overflow-hidden rounded-pildora bg-capa-alta"
                    role="progressbar"
                    aria-label={`${NOMBRE_AREA[a.area]}: ${porcentaje}% de aciertos en ${a.questions} ${a.questions === 1 ? 'pregunta' : 'preguntas'}`}
                    aria-valuenow={porcentaje}
                    aria-valuemin={0}
                    aria-valuemax={100}
                  >
                    <div
                      className="h-full rounded-pildora bg-acento"
                      style={{ width: `${porcentaje}%` }}
                    />
                  </div>
                  <Texto estilo="apoyo">
                    {aciertos} de {a.questions} {a.questions === 1 ? 'pregunta' : 'preguntas'}
                  </Texto>
                </div>
              );
            })}
          </Tarjeta>
        </section>
      ) : null}

      {perfil.progreso && perfil.progreso.logros.length > 0 ? (
        <section className="flex flex-col gap-3">
          <Texto estilo="rotulo" como="h2">
            Logros
          </Texto>
          <Tarjeta className="flex flex-col gap-2">
            {perfil.progreso.logros.map((l) => (
              <Texto key={l} estilo="cuerpo">
                {l}
              </Texto>
            ))}
          </Tarjeta>
        </section>
      ) : null}

      {/* Last, quiet, and never beside the friendly buttons.
          Reporting is not a thing to do by accident on a screen
          whose main action is «be friends». */}
      {alDenunciar ? (
        <Boton
          variante="plano"
          ancho={false}
          alTocar={() => alDenunciar({ id: perfil.id, alias: perfil.alias })}
        >
          Denunciar o bloquear
        </Boton>
      ) : null}
    </div>
  );
}

/**
 * The one button under the name, chosen by the relationship.
 *
 * The server sends `relacion` precisely so this decision is made
 * once, in one place, from one field. Working it out on the client
 * would mean loading a friend list and a request list first — and a
 * screen that guesses offers «Enviar solicitud» to somebody who is
 * already a friend.
 */
function AccionPrincipal({
  perfil,
  alPedirAmistad,
  pidiendoAmistad,
  alRetar,
}: {
  perfil: PerfilPublico;
  alPedirAmistad?: (id: string) => void;
  pidiendoAmistad: boolean;
  alRetar?: (id: string) => void;
}) {
  if (perfil.relacion === 'amigos') {
    if (!alRetar) return null;
    return (
      <Boton ancho={false} alTocar={() => alRetar(perfil.id)}>
        Retar a un duelo
      </Boton>
    );
  }

  if (perfil.relacion === 'solicitud-enviada') {
    /* Not a button. There is nothing to press — the request is with
       the other person — and a disabled button that says
       «Pendiente» still invites a click and then ignores it. */
    return <Texto estilo="apoyo">Ya le enviaste una solicitud</Texto>;
  }

  if (perfil.relacion === 'solicitud-recibida') {
    /* Answered on the duels screen, where accepting and rejecting
       sit side by side. Offering only «Aceptar» here would be a
       one-sided choice on the screen where someone is deciding. */
    return <Texto estilo="apoyo">Te envió una solicitud</Texto>;
  }

  if (!alPedirAmistad) return null;

  return (
    <Boton
      ancho={false}
      cargando={pidiendoAmistad}
      deshabilitado={pidiendoAmistad}
      alTocar={() => alPedirAmistad(perfil.id)}
    >
      Enviar solicitud
    </Boton>
  );
}
