import { z } from 'zod';

export const preferenciaDeAvisos = z.object({
  duelos: z.boolean(),
  amigos: z.boolean(),
  informe: z.boolean(),
  recordatorio: z.boolean(),
  horaLocal: z.number().int().min(0).max(23),
});

export const configDeAvisos = z.object({
  /* False when the server has no VAPID keys. The screen then hides
     the switches entirely rather than offering one that cannot
     work: a control that is permanently inert reads as broken, not
     as «not set up». */
  configurado: z.boolean(),
  clavePublica: z.string().nullable(),
  preferencia: preferenciaDeAvisos,
});

export type ConfigDeAvisos = z.infer<typeof configDeAvisos>;
export type PreferenciaDeAvisos = z.infer<typeof preferenciaDeAvisos>;
