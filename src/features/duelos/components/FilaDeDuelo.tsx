import type { ReactNode } from 'react';
import { Avatar, Tarjeta, Texto } from '@/shared/ui';
import type { Duelo } from '../api/esquemas';

/**
 * One duel, as a card.
 *
 * `plana` is not decoration here: it is how the screen says «this one
 * is not your move». A raised card is something to act on, and a row
 * that is only news must not be able to pass for one. The flat list
 * this replaced rendered both the same way, so «te toca» was
 * indistinguishable from «no hay nada que hacer» — the one
 * distinction the screen exists to draw.
 */
export function FilaDeDuelo({
  duelo,
  apoyo,
  accion,
  plana = false,
}: {
  duelo: Duelo;
  apoyo: string;
  accion?: ReactNode;
  plana?: boolean;
}) {
  const nombre = duelo.contra?.alias ?? 'Rival';

  return (
    <Tarjeta variante={plana ? 'plana' : 'alzada'}>
      <div className="flex items-center justify-between gap-3">
        <div className="flex min-w-0 flex-1 items-center gap-3">
          <Avatar
            nombre={nombre}
            figura={duelo.contra?.avatar}
            color={duelo.contra?.avatarColor}
          />
          <div className="flex min-w-0 flex-col gap-0.5">
            {/* 14px semibold, the app's name size. Not a `Texto`
                style: the scale has no 14px semibold, and inventing
                one here would add a fifteenth size to the system by
                the back door. */}
            <span className="truncate text-[14px] font-semibold text-texto">{nombre}</span>
            <Texto estilo="apoyo">{apoyo}</Texto>
          </div>
        </div>
        {accion ? <div className="shrink-0">{accion}</div> : null}
      </div>
    </Tarjeta>
  );
}
