import { Avatar, Aviso, Boton, EsqueletoLista, Marco, Tarjeta, Texto } from '@/shared/ui';
import { useModeracion } from '@/features/duelos/hooks/useDuelos';
import { desdeCuando } from '@/features/duelos/model/fechas';

/**
 * Who this learner has blocked.
 *
 * Its own screen rather than the bottom section of the privacy
 * settings. Unblocking somebody is a decision of its own, and it
 * should not require scrolling past your own alias and a legal
 * notice to reach.
 *
 * A block works in both directions: neither of them finds the
 * other, and any duel between them was cancelled when it was made.
 * Said on the screen, because a one-way reading of it is the
 * difference between feeling safe and not.
 *
 * Ported from `movil/src/app/bloqueados.tsx`. One addition: the row
 * says when the block happened. `creadoEn` was already in the
 * schema and `desdeCuando` was already written, and «hace 3 días»
 * is what tells somebody looking at a name they half-remember
 * whether this was the person from last week.
 */
export default function Bloqueados() {
  const moderacion = useModeracion();

  return (
    <Marco>
      <div className="flex flex-col gap-5">
        <Texto estilo="titulo-grande">Bloqueados</Texto>

        {moderacion.cargando ? <EsqueletoLista filas={2} /> : null}

        {/* Before the empty state, because a failed fetch and an
            empty list both arrive as `[]`. «No has bloqueado a
            nadie» over a request that never answered tells somebody
            their blocks are gone — which, on this screen, is the
            one thing that must never be said falsely. */}
        {moderacion.fallo ? (
          <Aviso mensaje={moderacion.fallo.mensaje} detalle={moderacion.fallo.detalle} />
        ) : null}

        {!moderacion.cargando && !moderacion.fallo && moderacion.bloqueados.length === 0 ? (
          <Tarjeta variante="plana" className="flex flex-col gap-1">
            <Texto estilo="cuerpo" className="font-semibold">
              No has bloqueado a nadie
            </Texto>
            <Texto estilo="apoyo">
              Si alguien te molesta, puedes bloquearlo o denunciarlo desde su perfil o desde el
              duelo. Al denunciar lo bloqueamos de inmediato.
            </Texto>
          </Tarjeta>
        ) : null}

        {moderacion.bloqueados.map((b) => (
          <Tarjeta key={b.bloqueado.id} className="flex items-center gap-3">
            <Avatar
              nombre={b.bloqueado.alias ?? ''}
              figura={b.bloqueado.avatar}
              color={b.bloqueado.avatarColor}
            />
            <div className="flex min-w-0 flex-1 flex-col gap-0.5">
              <span className="truncate text-[14px] font-semibold text-texto">
                {b.bloqueado.alias ?? 'Sin nombre'}
              </span>
              <Texto estilo="apoyo">Lo bloqueaste {desdeCuando(b.creadoEn)}</Texto>
            </div>
            <Boton
              variante="plano"
              ancho={false}
              etiqueta={`Desbloquear a ${b.bloqueado.alias ?? 'esta persona'}`}
              deshabilitado={moderacion.bloqueando}
              alTocar={() => void moderacion.desbloquear(b.bloqueado.id)}
            >
              Desbloquear
            </Boton>
          </Tarjeta>
        ))}

        {moderacion.bloqueados.length > 0 ? (
          <Texto estilo="apoyo">
            Mientras estén bloqueados, ninguno de los dos encuentra al otro ni puede retarlo.
          </Texto>
        ) : null}
      </div>
    </Marco>
  );
}
