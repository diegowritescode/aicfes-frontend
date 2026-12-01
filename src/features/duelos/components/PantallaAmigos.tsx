import { Avatar, Aviso, Boton, EsqueletoLista, Tarjeta, Texto } from '@/shared/ui';
import { EmpujonDeAvisos } from '@/features/avisos/components/EmpujonDeAvisos';
import { useAmigos } from '../hooks/useDuelos';
import { FilaDePersona } from './FilaDePersona';
import { desdeCuando } from '../model/fechas';
import type { Amistad } from '../api/esquemas';

/**
 * The people this learner duels, and the requests either way.
 *
 * Three lists in a deliberate order: what is waiting on them, who
 * they already have, and what they are waiting on. Only the first
 * is something to act on.
 *
 * Ported from `movil/src/app/amigos.tsx`.
 */
export function PantallaAmigos({
  onVerPerfil,
  onRetar,
  retando = false,
}: {
  onVerPerfil: (usuarioId: string) => void;
  onRetar: (usuarioId: string) => void;
  retando?: boolean;
}) {
  const amigos = useAmigos();

  const nadie =
    amigos.amigos.length === 0 &&
    amigos.porResponder.length === 0 &&
    amigos.enviadas.length === 0;

  if (amigos.cargando && nadie) return <EsqueletoLista filas={3} />;

  return (
    <div className="flex flex-col gap-5">
      <Texto estilo="titulo-grande" como="h1">
        Amigos
      </Texto>

      {amigos.fallo ? (
        <Aviso mensaje={amigos.fallo.mensaje} detalle={amigos.fallo.detalle} />
      ) : null}

      {/* Only when there is a request sitting here: that is the
          case where being told would have helped. */}
      {amigos.porResponder.length > 0 ? (
        <EmpujonDeAvisos
          tipo="amigos"
          texto="Te enteras cuando alguien te pida ser su amigo."
        />
      ) : null}

      {/* First, because it is the only thing waiting on them. */}
      {amigos.porResponder.length > 0 ? (
        <section className="flex flex-col gap-3">
          <Texto estilo="rotulo" como="h2">
            Te pidieron ser amigos
          </Texto>
          {amigos.porResponder.map((a) => (
            <Tarjeta key={a.id} className="flex flex-col gap-3">
              <div className="flex items-center gap-3">
                <Avatar
                  nombre={a.amigo.alias ?? ''}
                  figura={a.amigo.avatar}
                  color={a.amigo.avatarColor}
                />
                <Texto estilo="cuerpo" className="font-semibold">
                  {a.amigo.alias ?? 'Sin nombre'}
                </Texto>
              </div>
              <div className="flex gap-2">
                <div className="flex-1">
                  <Boton
                    alTocar={() => void amigos.responder({ id: a.id, acepta: true })}
                    deshabilitado={amigos.respondiendo}
                  >
                    Aceptar
                  </Boton>
                </div>
                <div className="flex-1">
                  <Boton
                    variante="contorno"
                    alTocar={() => void amigos.responder({ id: a.id, acepta: false })}
                    deshabilitado={amigos.respondiendo}
                  >
                    Rechazar
                  </Boton>
                </div>
              </div>
            </Tarjeta>
          ))}
        </section>
      ) : null}

      {amigos.amigos.length > 0 ? (
        <section className="flex flex-col gap-3">
          <Texto estilo="rotulo" como="h2">
            Tus amigos
          </Texto>
          {amigos.amigos.map((a) => (
            <FilaDePersona
              key={a.id}
              nombre={a.amigo.alias ?? 'Sin nombre'}
              figura={a.amigo.avatar}
              color={a.amigo.avatarColor}
              alAbrir={() => onVerPerfil(a.amigo.id)}
            >
              <Boton
                variante="plano"
                ancho={false}
                etiqueta={`Retar a ${a.amigo.alias ?? 'tu amigo'}`}
                deshabilitado={retando}
                alTocar={() => onRetar(a.amigo.id)}
              >
                Retar
              </Boton>
            </FilaDePersona>
          ))}
        </section>
      ) : null}

      {/* Last, and it says why it can do nothing yet.

          The first version showed a name, an avatar and a chip
          reading «pendiente», and that was all. Diego clicked one of
          these expecting the profile to open: an avatar and a name
          on a card look exactly like the rows above, which do open.
          The row cannot open a profile — the server refuses one
          without an accepted friendship, and it is right to, since a
          profile readable before the other person agrees turns a
          friend request into a way to look at their account. So the
          row has to say so itself. */}
      {amigos.enviadas.length > 0 ? (
        <section className="flex flex-col gap-3">
          <Texto estilo="rotulo" como="h2">
            Esperando respuesta
          </Texto>
          <Texto estilo="apoyo">Podrás ver su perfil cuando acepten.</Texto>
          {amigos.enviadas.map((a) => (
            <FilaEnviada
              key={a.id}
              amistad={a}
              alCancelar={() => void amigos.quitar(a.amigo.id)}
              cancelando={amigos.quitando}
            />
          ))}
        </section>
      ) : null}

      {nadie && !amigos.cargando ? (
        <div className="flex flex-col gap-2">
          <Texto estilo="cuerpo">Todavía no tienes amigos aquí.</Texto>
          <Texto estilo="apoyo" className="max-w-lectura">
            Búscalos por su nombre desde Duelos y rétalos. Para que te encuentren a ti, escoge un
            nombre en tu perfil.
          </Texto>
        </div>
      ) : null}
    </div>
  );
}

/**
 * A request this learner sent, and the only thing they can do about
 * it.
 *
 * Deliberately not clickable, and deliberately not silent about it.
 * The card above it opens a profile; this one cannot, because the
 * server will not serve a profile without an accepted friendship.
 * Looking the same as a row that opens and then doing nothing is the
 * worst of the three options — it reads as the app being broken.
 *
 * «Cancelar» exists because a request with no way out is a dead row
 * the learner carries forever. It reuses `quitarAmigo`: on the
 * server, removing a friendship and withdrawing a request are the
 * same delete.
 */
function FilaEnviada({
  amistad,
  alCancelar,
  cancelando,
}: {
  amistad: Amistad;
  alCancelar: () => void;
  cancelando: boolean;
}) {
  const nombre = amistad.amigo.alias ?? 'Sin nombre';

  return (
    <Tarjeta variante="plana" className="flex flex-col gap-2">
      <div className="flex items-center justify-between gap-3">
        <div className="flex min-w-0 flex-1 items-center gap-3">
          <Avatar
            nombre={nombre}
            figura={amistad.amigo.avatar}
            color={amistad.amigo.avatarColor}
          />
          <div className="flex min-w-0 flex-col gap-0.5">
            <span className="truncate text-[14px] font-semibold text-texto">{nombre}</span>
            <Texto estilo="apoyo">Le pediste ser amigos {desdeCuando(amistad.creadoEn)}</Texto>
          </div>
        </div>
        <Boton
          variante="plano"
          ancho={false}
          etiqueta={`Cancelar la solicitud a ${nombre}`}
          deshabilitado={cancelando}
          alTocar={alCancelar}
        >
          Cancelar
        </Boton>
      </div>
    </Tarjeta>
  );
}
