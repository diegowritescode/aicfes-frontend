/**
 * The service worker, for notifications and nothing else.
 *
 * It does NOT cache anything. A caching service worker on an app
 * that deploys by replacing a container is how people end up seeing
 * last week's build with no way to force a refresh — and this app
 * has no offline story on the web, so there is nothing to gain for
 * that risk. It exists because `showNotification` can only be called
 * from one, which is the whole reason this file is here.
 *
 * It is served from the site's own origin, so `script-src 'self'`
 * covers it and the CSP needs no change.
 */

/* Take over without waiting for every tab to close, so a learner
   who just turned notifications on does not have to restart the
   browser for the first one to arrive. */
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', (e) => e.waitUntil(self.clients.claim()));

self.addEventListener('push', (evento) => {
  /* Every branch ends in `showNotification`.
   *
   * Chrome and Firefox show their own «this site has been updated in
   * the background» notice when a push arrives and the worker shows
   * nothing. So a payload that fails to parse must still produce
   * something, and something vague written by us beats a browser
   * string the learner has never seen. */
  let datos = { titulo: 'AICFES', cuerpo: 'Tienes algo nuevo.', url: '/', etiqueta: 'aicfes' };

  try {
    if (evento.data) {
      const crudo = evento.data.json();
      datos = {
        titulo: typeof crudo.titulo === 'string' ? crudo.titulo : datos.titulo,
        cuerpo: typeof crudo.cuerpo === 'string' ? crudo.cuerpo : datos.cuerpo,
        url: typeof crudo.url === 'string' ? crudo.url : datos.url,
        etiqueta: typeof crudo.etiqueta === 'string' ? crudo.etiqueta : datos.etiqueta,
      };
    }
  } catch {
    /* Left as the defaults above. */
  }

  evento.waitUntil(
    self.registration.showNotification(datos.titulo, {
      body: datos.cuerpo,
      icon: '/apple-touch-icon.png',
      badge: '/favicon.svg',
      /* Collapses repeats: three duel invitations tagged the same
         show as one notification rather than a stack of three. The
         server tags duels by duel id precisely so that three
         DIFFERENT duels do not collapse into one. */
      tag: datos.etiqueta,
      data: { url: datos.url },
      /* No `requireInteraction`. A notification that will not go
         away until it is clicked is a notification people turn off. */
    }),
  );
});

self.addEventListener('notificationclick', (evento) => {
  evento.notification.close();
  const destino = evento.notification.data?.url || '/';

  evento.waitUntil(
    (async () => {
      const abiertas = await self.clients.matchAll({
        type: 'window',
        includeUncontrolled: true,
      });

      /* Focus a tab that is already on this site and navigate it,
         rather than opening a second one. Somebody who clicks three
         notifications should not end up with three AICFES tabs. */
      for (const tab of abiertas) {
        if (new URL(tab.url).origin === self.location.origin) {
          await tab.focus();
          if ('navigate' in tab) {
            try {
              await tab.navigate(destino);
            } catch {
              /* Firefox refuses `navigate` on a cross-document URL.
                 The tab is focused, which is most of the value. */
            }
          }
          return;
        }
      }

      await self.clients.openWindow(destino);
    })(),
  );
});
