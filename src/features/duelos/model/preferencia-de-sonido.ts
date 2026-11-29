/**
 * Whether the app is allowed to make noise.
 *
 * The web half of `movil/src/core/almacenamiento/sonido.ts`, down to
 * the storage key — so a learner who uses both reads one preference
 * only in the sense that each device remembers its own. There is no
 * sync, and there should not be: sound is a decision about the room
 * you are in, not about your account.
 *
 * Synchronous, which the app's version cannot be. That removes a
 * window the app has to live with: there, the hook starts `true` and
 * is corrected when `AsyncStorage` answers, so the first answer of
 * the first round after launch plays for somebody who muted it.
 *
 * Reads return `true` on failure rather than throwing. Sound on is
 * the state the learner chose by not turning it off, and a storage
 * error must not silently mute a feature they enabled. `localStorage`
 * does throw: Safari in private browsing, a browser with site data
 * blocked, an iframe with third-party storage denied.
 */

const CLAVE = 'aicfes.sonido.activo';

export function sonidoEstaActivo(): boolean {
  try {
    const crudo = localStorage.getItem(CLAVE);
    /* Never written means never turned off. The default is on,
       because a game whose sound has to be discovered in settings is
       a game nobody hears. */
    return crudo === null ? true : crudo === 'si';
  } catch {
    return true;
  }
}

export function guardarSonido(activo: boolean): void {
  try {
    localStorage.setItem(CLAVE, activo ? 'si' : 'no');
  } catch {
    /* A preference that fails to save is a preference that reverts on
       reload, which is bad but not worth a crash in front of a
       learner. */
  }
}
