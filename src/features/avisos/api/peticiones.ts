import { z } from 'zod';
import { pedir } from '@/core/http/cliente';
import { configDeAvisos, preferenciaDeAvisos } from './esquemas';

export function leerConfigDeAvisos() {
  return pedir({ ruta: '/api/push/config', esquema: configDeAvisos });
}

export function guardarSuscripcion(sus: PushSubscriptionJSON) {
  return pedir({
    ruta: '/api/push/suscripcion',
    metodo: 'POST',
    cuerpo: sus,
    esquema: z.object({ ok: z.boolean() }),
  });
}

export function borrarSuscripcion(endpoint: string) {
  return pedir({
    ruta: '/api/push/suscripcion',
    metodo: 'DELETE',
    cuerpo: { endpoint },
    esquema: z.object({ ok: z.boolean() }),
  });
}

export function guardarPreferencia(cambios: Record<string, boolean | number>) {
  return pedir({
    ruta: '/api/push/preferencia',
    metodo: 'POST',
    cuerpo: cambios,
    esquema: z.object({ ok: z.boolean(), preferencia: preferenciaDeAvisos }),
  });
}

/* A notification to myself, through the same path as a real one.
   The only way to tell «the switch is on» from «notifications
   actually arrive on this machine», which look identical from a
   settings screen and are very different facts. */
export function mandarmeUnaPrueba() {
  return pedir({
    ruta: '/api/push/prueba',
    metodo: 'POST',
    cuerpo: {},
    esquema: z.object({ ok: z.boolean() }),
  });
}
