import { z } from 'zod';
import { getStoredAuth, refreshAuthToken, setAuthToken, setStoredAuth } from '@/services/api';
import { limiteDe } from './model/limite';

/**
 * One place that talks to the server, for everything built from here.
 *
 * Ported from `movil/src/core/http/cliente.ts`, which was itself
 * written against THIS project's `services/api.ts`: 34 exported
 * functions in 1,233 lines, each repeating the same try/catch, the
 * same token header and the same guesswork about the response shape.
 * The app solved that and the web kept the problem; this brings the
 * answer back.
 *
 * `services/api.ts` stays. The fourteen screens that already work are
 * not worth rewriting to prove a point, and two clients coexisting is
 * cheaper than one risky sweep. New screens use this one.
 *
 * Three things it does that the old client does not:
 *
 *  1. **Validates.** Every response is parsed against a Zod schema at
 *     the boundary. The backend evolves, and a field that changed
 *     shape must fail here with a clear message rather than three
 *     screens later as `undefined is not an object`.
 *
 *  2. **Types the failure.** Callers get a discriminated union, not a
 *     thrown value of unknown shape. A session that expired, a quota
 *     that ran out and a network that dropped are different problems
 *     with different answers on screen.
 *
 *  3. **Times out.** A request with no deadline on a phone browser
 *     with one bar hangs until the reader gives up.
 */

/** What the API wraps every payload in. */
const sobre = z.object({
  ok: z.boolean().optional(),
  data: z.unknown().optional(),
  items: z.unknown().optional(),
  error: z.object({ code: z.string(), message: z.string() }).partial().optional(),
});

export type CodigoFallo =
  | 'sin_sesion'
  | 'sin_cuota'
  | 'sin_red'
  | 'tiempo_agotado'
  | 'respuesta_invalida'
  | 'servidor'
  | 'desconocido';

export interface Fallo {
  readonly codigo: CodigoFallo;
  /** Safe to show a learner: no stack traces, no provider errors. */
  readonly mensaje: string;
  /** The API's own code, when it sent one, for branching on specifics. */
  readonly codigoApi?: string;
  /** What actually went wrong, for us rather than for the learner.
      Never rendered as the primary message. */
  readonly detalle?: string;
}

export type Resultado<T> =
  | { readonly ok: true; readonly datos: T }
  | { readonly ok: false; readonly fallo: Fallo };

/** Messages a learner reads. Written for them, not for a log. */
const MENSAJES: Record<CodigoFallo, string> = {
  sin_sesion: 'Tu sesión expiró. Entra otra vez.',
  sin_cuota: 'Llegaste al límite de práctica de hoy. Mañana sigues.',
  sin_red: 'Sin conexión. Revisa tu internet e intenta de nuevo.',
  tiempo_agotado: 'El servidor está tardando demasiado. Intenta de nuevo.',
  respuesta_invalida: 'Recibimos una respuesta que no entendimos. Intenta de nuevo.',
  servidor: 'Algo falló de nuestro lado. Intenta en un momento.',
  desconocido: 'Algo salió mal. Intenta de nuevo.',
};

function fallo(
  codigo: CodigoFallo,
  mensaje?: string,
  codigoApi?: string,
  detalle?: string,
): Resultado<never> {
  return {
    ok: false,
    fallo: { codigo, mensaje: mensaje ?? MENSAJES[codigo], codigoApi, detalle },
  };
}

export function codigoPorEstado(estado: number): CodigoFallo {
  if (estado === 401 || estado === 403) return 'sin_sesion';
  if (estado === 429) return 'sin_cuota';
  if (estado >= 500) return 'servidor';
  return 'desconocido';
}

/**
 * Which part of the envelope holds the answer.
 *
 * Payloads arrive as `{data}`, as `{items}`, or bare. Rather than make
 * every caller know which, unwrap here and let the schema decide
 * whether what came out is right.
 *
 * Checking for the key rather than using `??` is deliberate: `data:
 * null` is a real answer — «no question for you today» is how the
 * error-of-the-day endpoint says there is nothing to show — and `??`
 * would swallow that null and hand the whole envelope to a schema
 * expecting the payload.
 */
export function desenvolver(crudo: unknown): unknown {
  const cuerpo = (crudo ?? {}) as Record<string, unknown>;
  if ('data' in cuerpo) return cuerpo.data;
  if ('items' in cuerpo) return cuerpo.items;
  return crudo;
}

export interface OpcionesPeticion<T> {
  readonly ruta: string;
  readonly metodo?: 'GET' | 'POST' | 'PATCH' | 'DELETE';
  readonly cuerpo?: unknown;
  /** The shape this call promises to return. */
  readonly esquema: z.ZodType<T>;
  /** Public endpoints (sign-in, sign-up) send no token. */
  readonly conSesion?: boolean;
  /** Internal. Set when this call is already the retry after a
      renewal, so a second 401 is reported rather than renewed again. */
  readonly yaReintentado?: boolean;
}

const BASE = import.meta.env.VITE_API_URL as string | undefined;

export async function pedir<T>({
  ruta,
  metodo = 'GET',
  cuerpo,
  esquema,
  conSesion = true,
  yaReintentado = false,
}: OpcionesPeticion<T>): Promise<Resultado<T>> {
  const cabeceras: Record<string, string> = { 'Content-Type': 'application/json' };

  if (conSesion) {
    const sesion = getStoredAuth();
    if (sesion?.token) cabeceras.Authorization = `Bearer ${sesion.token}`;
  }

  const abortador = new AbortController();
  const temporizador = setTimeout(() => abortador.abort(), limiteDe(ruta)) as unknown as number;

  let respuesta: Response;
  try {
    respuesta = await fetch(`${BASE ?? ''}${ruta}`, {
      method: metodo,
      headers: cabeceras,
      body: cuerpo === undefined ? undefined : JSON.stringify(cuerpo),
      signal: abortador.signal,
      /* The refresh token lives in a cookie for this client, unlike
         the app, which has no cookie jar and takes it in the body. */
      credentials: 'include',
    });
  } catch (error) {
    /* AbortError means our own deadline fired; anything else here is
       the network, because the request never reached a server that
       could answer. The detail carries the real error — a refused
       handshake, a DNS miss and a captive portal all look the same
       to a reader and need different advice from us. */
    const agotado = error instanceof Error && error.name === 'AbortError';
    const detalle =
      error instanceof Error ? `${error.name}: ${error.message}` : `no-Error: ${String(error)}`;
    return fallo(
      agotado ? 'tiempo_agotado' : 'sin_red',
      undefined,
      undefined,
      agotado ? `${detalle} (límite ${limiteDe(ruta)} ms en ${ruta})` : `${detalle} (${ruta})`,
    );
  } finally {
    clearTimeout(temporizador);
  }

  let crudo: unknown;
  try {
    crudo = await respuesta.json();
  } catch {
    /* A non-JSON body on a failing status is a proxy or gateway page,
       which says more about the status than about the body. */
    return respuesta.ok ? fallo('respuesta_invalida') : fallo(codigoPorEstado(respuesta.status));
  }

  const envoltura = sobre.safeParse(crudo);
  const datosApi = envoltura.success ? envoltura.data : undefined;

  if (!respuesta.ok || datosApi?.ok === false) {
    const codigo = codigoPorEstado(respuesta.status);

    /* An expired access token is the one failure we can fix without
       telling the learner. Renew once and repeat; only if that fails
       is a sign-in screen honest.

       `yaReintentado` stops the loop: a route that answers 401 for a
       reason renewal cannot fix would otherwise retry forever. Public
       routes are excluded because a 401 from sign-in means the
       password was wrong, not that the session aged out. */
    if (codigo === 'sin_sesion' && conSesion && !yaReintentado) {
      const nueva = await refreshAuthToken();
      if (nueva.success && nueva.token) {
        setAuthToken(nueva.token);
        const previa = getStoredAuth();
        if (previa) setStoredAuth({ ...previa, token: nueva.token });
        return pedir({ ruta, metodo, cuerpo, esquema, conSesion, yaReintentado: true });
      }
    }

    /* The API's own message is written for learners and is more
       specific than ours — «puede pedir hasta 12» beats «llegó al
       límite». Prefer it when there is one. */
    return fallo(codigo, datosApi?.error?.message, datosApi?.error?.code);
  }

  const analizado = esquema.safeParse(desenvolver(crudo));

  if (!analizado.success) {
    if (import.meta.env.DEV) {
      console.warn(`Respuesta inesperada en ${ruta}:`, analizado.error.issues);
    }
    return fallo('respuesta_invalida');
  }

  return { ok: true, datos: analizado.data };
}
