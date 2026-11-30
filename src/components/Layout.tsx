import { type ReactNode } from 'react';
import { Marco, PieDelRiel } from '@/shared/ui';
import type { FormaDePagina } from '@/shared/ui/organismos/Marco';
import { useAuth } from '@/context/AuthContext';
import { usePerfilDeDuelos } from '@/features/duelos/hooks/useDuelos';

/**
 * The frame, kept as a name the pages already call.
 *
 * The real layout is `shared/ui/organismos/Marco`. This file holds
 * the one thing that cannot live in the design system: the rail's
 * footer needs the signed-in learner's profile, and a design-system
 * organism may not reach into a feature's hooks. `sistema-de-diseno.test.ts`
 * enforces that direction.
 *
 * `forma` is passed straight through to `Marco`, which is where the
 * two page widths live. This file used to decide the width itself,
 * from a list of two route names — see `Marco` for why that went.
 *
 * It also used to be the only way to get a rail footer at all, which
 * is why ten of the twelve signed-in pages had none: they call
 * `Marco` directly. The footer is wired in `Marco` now, so every
 * page gets it.
 */

/**
 * Who is signed in, for the bottom of the rail.
 *
 * What this replaced: a panel with the level, the streak, the week's
 * minutes and a sign-out button, crushed into a 220px column. The
 * numbers live on `/yo` now, which has room for them, and sign-out
 * lives in `/ajustes` under a line saying nothing is lost.
 */
export function PieConectado() {
  const { isAuthenticated } = useAuth();
  const perfil = usePerfilDeDuelos();

  if (!isAuthenticated) return null;

  return (
    <PieDelRiel
      alias={perfil.perfil?.alias ?? null}
      figura={perfil.perfil?.avatar}
      color={perfil.perfil?.avatarColor}
      /* `cargando` so the name is «—» in flight rather than «Sin
         nombre», which is a claim about the learner that may be
         false. A failed read lands in the same place. */
      cargando={perfil.cargando}
    />
  );
}

export function Layout({
  children,
  forma,
  enTarea,
}: {
  children: ReactNode;
  /** What the page is for. See `FormaDePagina` in `Marco`. */
  forma?: FormaDePagina;
  /** One task, no navigation. A review session, for instance. */
  enTarea?: boolean;
}) {
  return (
    <Marco forma={forma} enTarea={enTarea}>
      {children}
    </Marco>
  );
}
