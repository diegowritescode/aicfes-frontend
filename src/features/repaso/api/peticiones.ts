import { pedir } from '@/core/http/cliente';
import { repaso } from './esquemas';
import type { Area } from '@/shared/model/icfes';

/* 50 is the server's own ceiling (`Math.min(…, 50)` in
   `repaso.service.ts`), and asking for it costs one request instead
   of several. The default is 20, which is where «20 preguntas
   pendientes» came from on an account with 53: the page size was
   being read as the total.

   The count on screen comes from `resumen` either way — that one is
   computed over everything and is not capped — so this only decides
   how many questions one session can work through. */
export function leerRepaso(params: { area?: Area } = {}) {
  const cola = params.area ? `?area=${params.area}&limite=50` : '?limite=50';
  return pedir({ ruta: `/api/repaso${cola}`, esquema: repaso });
}
