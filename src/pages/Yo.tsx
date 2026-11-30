import {
  Marco,
  Avatar,
  Aviso,
  Boton,
  Esqueleto,
  FilaEnlace,
  NOMBRE_DE_FIGURA,
  Tarjeta,
  Texto,
  esFigura,
} from '@/shared/ui';
import { useAmigos, usePerfilDeDuelos } from '@/features/duelos/hooks/useDuelos';
import { useLogros, usePanel } from '@/features/panel/hooks/usePanel';
import { avanceDeNivel, misionesPendientes, muestraRacha } from '@/features/panel/model/reglas';

/**
 * This learner, as a profile rather than a dashboard.
 *
 * Ported from the app's «Yo» tab, which exists because the same
 * problem was solved there first: eight sections of numbers stacked
 * down one scroll — the streak, the level, the XP breakdown, the
 * five subjects, the weekly report, the missions, the achievements,
 * two settings cards and a sign-out. Everything was on screen and
 * nothing was findable.
 *
 * The rule: this screen shows WHO you are and HOW MUCH of
 * everything else there is. It does not show the everything else.
 * Each row names a destination and carries a count, so a learner
 * knows whether it is worth opening before they open it.
 *
 * Three figures stay inline — level, streak, friends — because they
 * answer «how am I doing», which is the question somebody opens this
 * page with. The rest live behind rows.
 *
 * The web had none of this. `/perfil` was the alias-and-description
 * form and nothing else, so there was no page that answered «who am
 * I here», and the level and streak existed only as a panel wedged
 * into the bottom of the sidebar.
 */
export default function Yo() {
  const { panel, cargando, fallo, recargar } = usePanel();
  const { logros } = useLogros();
  const perfilDuelos = usePerfilDeDuelos();
  const amigos = useAmigos();

  const perfil = perfilDuelos.perfil;

  /* Every count below is `null` when its source has not answered,
     and the rows render «—» for it.

     This matters more than it looks. A row's value is there so a
     learner knows whether the door is worth opening, and every one
     of these degrades to a confident zero: no panel means «al día»
     on the challenges, no achievements means «0 de 0», no friend
     list means «0». All three are statements about the learner, and
     a request that failed is not evidence for any of them. */
  const misiones = panel ? misionesPendientes(panel) : null;
  const ganados = logros ? logros.filter((l) => l.achieved).length : null;
  /* `cargando` is `isLoading`, which goes false once the request
     FAILS as well as when it succeeds — and the hook defaults the
     lists to `[]`, so a failed fetch would print a confident «0».
     The failure has to be checked too. */
  const sinAmigos = amigos.cargando || amigos.fallo !== null;
  const porResponder = sinAmigos ? null : amigos.porResponder.length;
  const cuantosAmigos = sinAmigos ? null : amigos.amigos.length;

  return (
    <Marco forma="lectura">
      <div className="flex flex-col gap-6">
        <div className="flex items-center justify-between gap-3">
          <Texto estilo="titulo-grande" como="h1">
            Yo
          </Texto>
          <Boton a="/ajustes" variante="contorno" ancho={false}>
            Ajustes
          </Boton>
        </div>

        {/* The profile, which the web did not have. The email is not
            here: it is the one field that identifies the account
            off-app, and it has no business on a page a learner shows
            a friend. It lives in Ajustes. */}
        <Tarjeta className="flex flex-col gap-4">
          <div className="flex items-center gap-4">
            {/* Only when there is an alias. `Avatar` derives its
                initials from the name, and an empty string gives an
                empty tile — a grey square that looks like a picture
                that failed to load rather than a profile nobody has
                named yet. The placeholder says which it is. */}
            {perfil?.alias ? (
              <Avatar
                nombre={perfil.alias}
                tamano="grande"
                figura={perfil.avatar}
                color={perfil.avatarColor}
              />
            ) : (
              <div
                className="flex h-[72px] w-[72px] shrink-0 items-center justify-center rounded-tarjeta bg-capa-alta"
                aria-hidden="true"
              >
                <Texto estilo="apoyo">?</Texto>
              </div>
            )}
            <div className="flex min-w-0 flex-col gap-0.5">
              <Texto estilo="opcion" como="p">
                {perfil?.alias ?? 'Sin nombre todavía'}
              </Texto>
              {perfil?.descripcion ? (
                <Texto estilo="apoyo">{perfil.descripcion}</Texto>
              ) : null}
              <Texto estilo="apoyo">
                {perfil?.alias
                  ? perfil.visible
                    ? 'Tus compañeros pueden encontrarte'
                    : 'Nadie puede encontrarte'
                  : 'Escoge un nombre para jugar con otros'}
              </Texto>
            </div>
          </div>
          <Boton a="/perfil" variante="contorno" ancho={false}>
            Editar perfil
          </Boton>
        </Tarjeta>

        {fallo ? (
          <div className="flex flex-col items-start gap-3">
            <Aviso
              mensaje="No pudimos cargar tu progreso."
              detalle="Es un problema nuestro, no tuyo."
            />
            <Boton variante="contorno" ancho={false} alTocar={() => void recargar()}>
              Reintentar
            </Boton>
          </div>
        ) : null}

        {cargando && !panel ? <Esqueleto className="h-32" /> : null}

        {/* The three numbers worth reading without opening anything. */}
        {panel ? (
          <Tarjeta className="flex flex-col gap-4">
            <dl className="grid grid-cols-3 gap-3">
              <Cifra etiqueta="Nivel" valor={panel.level.level} />
              <Cifra
                etiqueta={muestraRacha(panel) ? 'Días de racha' : 'Racha'}
                valor={panel.streak.currentDays}
              />
              <Cifra etiqueta="Amigos" valor={cuantosAmigos ?? '—'} />
            </dl>

            {/* The level bar stays inline, alone. It is the one
                figure that moves within a day, and a learner who
                sees it inch forward is being told the session
                counted — which is the whole reason to put a bar
                anywhere. */}
            <div className="flex flex-col gap-2">
              <div className="flex items-baseline justify-between gap-3">
                <Texto estilo="rotulo" como="p">
                  Nivel {panel.level.level}
                </Texto>
                <Texto estilo="apoyo">
                  {panel.level.currentXp} de {panel.level.nextLevelXp} XP
                </Texto>
              </div>
              <div
                className="h-1.5 overflow-hidden rounded-pildora bg-capa-alta"
                role="progressbar"
                aria-label={`Nivel ${panel.level.level}, ${panel.level.currentXp} de ${panel.level.nextLevelXp} XP`}
                aria-valuenow={panel.level.currentXp}
                aria-valuemin={0}
                aria-valuemax={panel.level.nextLevelXp}
              >
                <div
                  className="h-full rounded-pildora bg-acento"
                  style={{ width: `${avanceDeNivel(panel) * 100}%` }}
                />
              </div>
              {panel.streak.perdonUsado ? (
                <Texto estilo="apoyo" className="text-ganado">
                  Te perdonamos un día de racha.
                </Texto>
              ) : null}
            </div>
          </Tarjeta>
        ) : null}

        <section className="flex flex-col gap-3">
          <Texto estilo="rotulo" como="h2">
            Mi progreso
          </Texto>
          <div className="rounded-tarjeta bg-capa p-2">
            <FilaEnlace a="/materias" titulo="Mis materias">
              Cómo vas en cada una de las cinco.
            </FilaEnlace>
            <FilaEnlace
              a="/retos"
              titulo="Retos de hoy"
              derecha={
                <Texto estilo="apoyo">
                  {misiones === null ? '—' : misiones.length > 0 ? `${misiones.length}` : 'al día'}
                </Texto>
              }
            >
              Lo que puedes completar hoy.
            </FilaEnlace>
            <FilaEnlace
              a="/logros"
              titulo="Logros"
              derecha={
                <Texto estilo="apoyo">{logros ? `${ganados} de ${logros.length}` : '—'}</Texto>
              }
            >
              Lo que llevas conseguido y lo que falta.
            </FilaEnlace>
            <FilaEnlace a="/informe" titulo="Informe de la semana">
              Qué mejoraste y qué te toca.
            </FilaEnlace>
          </div>
        </section>

        <section className="flex flex-col gap-3">
          <Texto estilo="rotulo" como="h2">
            Social
          </Texto>
          <div className="rounded-tarjeta bg-capa p-2">
            <FilaEnlace
              a="/avatar"
              titulo="Mi avatar"
              derecha={
                <Texto estilo="apoyo">
                  {/* `esFigura` and not a cast: a slug from a newer
                      server is a word this build cannot draw, and the
                      avatar above already falls back to initials for
                      it. */}
                  {esFigura(perfil?.avatar) ? NOMBRE_DE_FIGURA[perfil.avatar] : 'Tus iniciales'}
                </Texto>
              }
            >
              Escoge una figura y su color.
            </FilaEnlace>
            <FilaEnlace
              a="/amigos"
              titulo="Amigos"
              derecha={<Texto estilo="apoyo">{cuantosAmigos === null ? '—' : cuantosAmigos}</Texto>}
            >
              {porResponder !== null && porResponder > 0
                ? porResponder === 1
                  ? 'Una solicitud esperando tu respuesta.'
                  : `${porResponder} solicitudes esperando tu respuesta.`
                : 'Con quién juegas duelos.'}
            </FilaEnlace>
          </div>
        </section>
      </div>
    </Marco>
  );
}

function Cifra({ etiqueta, valor }: { etiqueta: string; valor: number | string }) {
  return (
    <div className="flex flex-col gap-0.5 rounded-medio bg-capa-alta p-3">
      <dt className="text-[10px] font-bold uppercase tracking-[0.07em] text-texto-apagado">
        {etiqueta}
      </dt>
      <dd className="text-[20px] font-semibold text-texto">{valor}</dd>
    </div>
  );
}
