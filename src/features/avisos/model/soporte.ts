/**
 * What this browser can and cannot do about notifications, told
 * apart properly.
 *
 * Five states, not two, and conflating any of them produces a
 * screen that lies:
 *
 *  - `sin-soporte` — no service worker or no Push API. Safari on
 *    iOS before 16.4, and any browser in a private window on some
 *    platforms. There is nothing to offer.
 *  - `sin-servidor` — the server has no VAPID keys. The browser is
 *    fine; the feature is not set up.
 *  - `bloqueado` — the learner, or their browser's defaults, said
 *    no. **This cannot be undone from the page.** The only way back
 *    is browser settings, so the screen has to say that rather than
 *    show a switch that will do nothing when pressed.
 *  - `sin-pedir` — nobody has been asked yet. This is where the
 *    switch belongs.
 *  - `concedido` — allowed.
 *
 * The distinction that matters most is `bloqueado` against
 * `sin-pedir`. A browser reports both as a permission that is not
 * `granted`, and a screen that treats them the same shows a switch
 * that silently fails for everybody who ever pressed «Block».
 */
export type EstadoDeAvisos =
  | 'sin-soporte'
  | 'sin-servidor'
  | 'bloqueado'
  | 'sin-pedir'
  | 'concedido';

export function soportaAvisos(): boolean {
  return (
    typeof window !== 'undefined' &&
    'serviceWorker' in navigator &&
    'PushManager' in window &&
    'Notification' in window
  );
}

export function estadoDeAvisos(configuradoEnServidor: boolean): EstadoDeAvisos {
  if (!soportaAvisos()) return 'sin-soporte';
  if (!configuradoEnServidor) return 'sin-servidor';
  const permiso = Notification.permission;
  if (permiso === 'denied') return 'bloqueado';
  if (permiso === 'granted') return 'concedido';
  return 'sin-pedir';
}

/**
 * The VAPID public key, as the browser's subscribe() wants it.
 *
 * It arrives base64url and `applicationServerKey` takes bytes. This
 * conversion is a handful of lines and is the single most common
 * reason a subscription fails with a flat «InvalidAccessError» that
 * says nothing about why.
 *
 * The part that actually matters is the `-`/`_` substitution: skip
 * it and the bytes come out wrong in a few positions — rejected,
 * but not obviously broken. A test plants exactly that.
 *
 * The padding is the canonical form and does nothing in practice. I
 * measured it rather than assuming: `atob` in Node and in current
 * browsers decodes an unpadded string to the same bytes, for every
 * remainder. It stays because it costs one line and a stricter
 * implementation would need it — but there is no test for it, and
 * there should not be one pretending to check something that cannot
 * fail here.
 */
export function clavePublicaABytes(base64url: string): Uint8Array {
  const relleno = '='.repeat((4 - (base64url.length % 4)) % 4);
  const base64 = (base64url + relleno).replace(/-/g, '+').replace(/_/g, '/');
  const crudo = atob(base64);
  const bytes = new Uint8Array(crudo.length);
  for (let i = 0; i < crudo.length; i++) bytes[i] = crudo.charCodeAt(i);
  return bytes;
}
