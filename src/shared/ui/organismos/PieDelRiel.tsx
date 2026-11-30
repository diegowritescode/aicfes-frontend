import { Link } from 'react-router-dom';
import { Avatar } from '../atomos/Avatar';
import { Texto } from '../atomos/Texto';

/**
 * Who is signed in, at the bottom of the rail.
 *
 * It replaces a panel that carried the level, the streak, the week's
 * minutes and a sign-out button, and that only appeared on the two
 * pages which went through `Layout` — the other ten passed no
 * footer, so the rail ended at the fifth destination with roughly
 * 350px of empty white below it. Measured at 1440×900: navigation
 * ended at y=350 and the panel, where it existed at all, started at
 * y=700.
 *
 * What it shows now is the one thing a rail should: who you are and
 * the way to your own page. The numbers moved to `/yo`, which is a
 * screen with room for them — a level, a streak and a week's
 * minutes crushed into a 220px column were three figures nobody
 * could read and a card nobody could tap.
 *
 * Sign-out moved to `/ajustes`. A destructive-ish action parked at
 * the bottom of every page is a thing people hit by accident; in
 * Ajustes it sits under a line explaining that nothing is lost.
 *
 * This component takes the data rather than fetching it. A piece of
 * furniture that issues its own request would refetch on every
 * route change, and `capas.test.ts` in the app enforces the same
 * direction of dependency.
 */
export function PieDelRiel({
  alias,
  figura,
  color,
  cargando = false,
}: {
  /** Null when there is no alias yet, or when it could not be read. */
  alias: string | null;
  figura?: string | null;
  color?: number | null;
  cargando?: boolean;
}) {
  return (
    <Link
      to="/yo"
      className="flex min-h-control items-center gap-3 rounded-medio p-2 outline-none transition-colors hover:bg-capa-alta focus-visible:ring-2 focus-visible:ring-foco"
    >
      {alias ? (
        <Avatar nombre={alias} tamano="normal" figura={figura} color={color} />
      ) : (
        /* Not an `Avatar` with an empty name: it derives initials
           from the name, and an empty one gives a blank tile that
           reads as a picture which failed to load. */
        <div
          className="flex h-10 w-10 shrink-0 items-center justify-center rounded-chico bg-capa-alta"
          aria-hidden="true"
        >
          <Texto estilo="apoyo">?</Texto>
        </div>
      )}
      <div className="flex min-w-0 flex-col">
        <Texto estilo="opcion" como="p" className="truncate">
          {/* Three states, told apart. «—» while the request is in
              flight, because a name is not «sin nombre» until the
              server has said so; a failed read lands in the same
              place rather than claiming the learner never chose
              one. */}
          {cargando ? '—' : (alias ?? 'Sin nombre')}
        </Texto>
        <Texto estilo="apoyo">Ver mi perfil</Texto>
      </div>
    </Link>
  );
}
