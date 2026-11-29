import { esFigura, type Figura } from '@/shared/ui';
import { colorAvatar } from '@/shared/ui/tokens';

/**
 * What the avatar picker is showing, and whether it differs from
 * what the server holds.
 *
 * Pure and apart from the screen because three of these rules are
 * easy to get wrong in a way that looks fine:
 *
 *  - **Picking a colour must not clear the figure**, and picking a
 *    figure must not clear the colour. They are one decision sent
 *    in one request — `ponerAvatar` says why — so a picker that
 *    drops half of it saves a change the learner did not make.
 *  - **Null is a real value.** `null` means «my initials» and slot
 *    0 is índigo, a real choice. Anything written with `||` here
 *    treats both as «unset».
 *  - **An unknown slug falls back to initials.** A figure added in
 *    a later release reaches an older build as a word it cannot
 *    draw, and that must render as the derived avatar rather than
 *    an empty tile.
 */

export interface Eleccion {
  readonly figura: Figura | null;
  readonly color: number | null;
}

/**
 * What the server holds, cleaned.
 *
 * Out-of-range colours are treated as unset rather than clamped: a
 * colour silently becoming a different colour is the bug nobody
 * reports.
 */
export function loGuardado(perfil: {
  avatar?: string | null;
  avatarColor?: number | null;
}): Eleccion {
  const color =
    typeof perfil.avatarColor === 'number' &&
    perfil.avatarColor >= 0 &&
    perfil.avatarColor < colorAvatar.length
      ? perfil.avatarColor
      : null;

  return { figura: esFigura(perfil.avatar) ? perfil.avatar : null, color };
}

/**
 * Applies one choice on top of the current one.
 *
 * `undefined` means «not part of this choice» and `null` means «the
 * derived one». They are different, which is why the signature uses
 * optional keys rather than nullable values.
 */
export function escoger(actual: Eleccion, cambio: Partial<Eleccion>): Eleccion {
  return {
    figura: cambio.figura !== undefined ? cambio.figura : actual.figura,
    color: cambio.color !== undefined ? cambio.color : actual.color,
  };
}

/** Whether there is anything to save. */
export function hayCambio(actual: Eleccion, guardado: Eleccion): boolean {
  return actual.figura !== guardado.figura || actual.color !== guardado.color;
}
