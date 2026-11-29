import { describe, expect, it, vi, beforeEach } from 'vitest';

/**
 * The client is the only place new screens talk to the server, so
 * these are the rules they all inherit.
 *
 * Ported from `movil/src/core/http/cliente.test.ts`. What is pinned
 * here is what `services/api.ts` got wrong by having nowhere to put
 * it: a failure that cannot be told apart from another failure, a
 * response shape nobody checked, and a request with no deadline.
 */

const leerSesion = vi.fn();
const renovar = vi.fn();
vi.mock('@/services/api', () => ({
  getStoredAuth: () => leerSesion(),
  refreshAuthToken: () => renovar(),
  setAuthToken: vi.fn(),
  setStoredAuth: vi.fn(),
}));

const { pedir, codigoPorEstado, desenvolver } = await import('./cliente');
const { z } = await import('zod');

const esquema = z.object({ id: z.string(), total: z.number() });

function responder(cuerpo: unknown, estado = 200) {
  return Promise.resolve({
    ok: estado >= 200 && estado < 300,
    status: estado,
    json: () => Promise.resolve(cuerpo),
  } as Response);
}

beforeEach(() => {
  leerSesion.mockReset();
  leerSesion.mockReturnValue(null);
  renovar.mockReset();
  renovar.mockResolvedValue({ success: false });
  vi.unstubAllGlobals();
});

describe('respuestas correctas', () => {
  it('desenvuelve {ok, data} y valida la forma', async () => {
    vi.stubGlobal('fetch', () => responder({ ok: true, data: { id: 'a', total: 3 } }));
    const r = await pedir({ ruta: '/x', esquema });
    expect(r.ok).toBe(true);
    if (r.ok) expect(r.datos).toEqual({ id: 'a', total: 3 });
  });

  it('también desenvuelve {items}, que es la otra forma del API', async () => {
    vi.stubGlobal('fetch', () => responder({ items: { id: 'b', total: 1 } }));
    const r = await pedir({ ruta: '/x', esquema });
    expect(r.ok).toBe(true);
  });

  it('acepta campos nuevos que el cliente todavía no usa', async () => {
    /* The backend ships ahead of the client routinely. A response
       with an extra key must not fail: that would make every server
       deploy a client outage. */
    vi.stubGlobal('fetch', () =>
      responder({ ok: true, data: { id: 'a', total: 3, recienAgregado: 'x' } }),
    );
    const r = await pedir({ ruta: '/x', esquema });
    expect(r.ok).toBe(true);
  });
});

describe('una forma inesperada se detiene en la frontera', () => {
  it('un campo con el tipo cambiado falla aquí, no tres pantallas después', async () => {
    /* This is the whole reason for the schema. Without it, `total`
       arrives as a string and something far away throws
       `undefined is not an object`. */
    vi.stubGlobal('fetch', () => responder({ ok: true, data: { id: 'a', total: '3' } }));
    const r = await pedir({ ruta: '/x', esquema });
    expect(r.ok).toBe(false);
    if (!r.ok) expect(r.fallo.codigo).toBe('respuesta_invalida');
  });

  it('un cuerpo que no es JSON no revienta', async () => {
    /* A gateway error page. The status says more than the body. */
    vi.stubGlobal('fetch', () =>
      Promise.resolve({
        ok: false,
        status: 502,
        json: () => Promise.reject(new Error('no es JSON')),
      } as unknown as Response),
    );
    const r = await pedir({ ruta: '/x', esquema });
    expect(r.ok).toBe(false);
    if (!r.ok) expect(r.fallo.codigo).toBe('servidor');
  });
});

describe('los fallos se distinguen entre sí', () => {
  it('401 es sesión expirada, no «algo salió mal»', async () => {
    vi.stubGlobal('fetch', () => responder({ ok: false }, 401));
    const r = await pedir({ ruta: '/x', esquema });
    expect(r.ok).toBe(false);
    if (!r.ok) expect(r.fallo.codigo).toBe('sin_sesion');
  });

  it('429 conserva el mensaje del servidor, que es más específico', async () => {
    /* «Puede pedir hasta 12» beats «llegaste al límite». */
    vi.stubGlobal('fetch', () =>
      responder(
        { ok: false, error: { code: 'QUOTA', message: 'Hoy puede pedir hasta 12.' } },
        429,
      ),
    );
    const r = await pedir({ ruta: '/x', esquema });
    expect(r.ok).toBe(false);
    if (!r.ok) {
      expect(r.fallo.codigo).toBe('sin_cuota');
      expect(r.fallo.mensaje).toBe('Hoy puede pedir hasta 12.');
      expect(r.fallo.codigoApi).toBe('QUOTA');
    }
  });

  it('500 es del servidor', async () => {
    vi.stubGlobal('fetch', () => responder({ ok: false }, 500));
    const r = await pedir({ ruta: '/x', esquema });
    if (!r.ok) expect(r.fallo.codigo).toBe('servidor');
  });

  it('la red caída es su propio caso', async () => {
    vi.stubGlobal('fetch', () => Promise.reject(new TypeError('Failed to fetch')));
    const r = await pedir({ ruta: '/x', esquema });
    expect(r.ok).toBe(false);
    if (!r.ok) {
      expect(r.fallo.codigo).toBe('sin_red');
      /* The detail carries what actually failed: a reader is told
         «sin conexión» either way, and we need to tell a refused
         handshake from a DNS miss after the fact. */
      expect(r.fallo.detalle).toContain('TypeError');
    }
  });

  it('el tiempo agotado no se confunde con la red caída', async () => {
    const abortado = new Error('abortado');
    abortado.name = 'AbortError';
    vi.stubGlobal('fetch', () => Promise.reject(abortado));
    const r = await pedir({ ruta: '/x', esquema });
    if (!r.ok) expect(r.fallo.codigo).toBe('tiempo_agotado');
  });

  it('un 200 con ok:false sigue siendo un fallo', async () => {
    /* The API answers 200 with `ok: false` in places. Trusting the
       status alone would hand the envelope to the schema and report
       a shape error for what is really a refusal. */
    vi.stubGlobal('fetch', () =>
      responder({ ok: false, error: { code: 'NO', message: 'No se pudo.' } }, 200),
    );
    const r = await pedir({ ruta: '/x', esquema });
    expect(r.ok).toBe(false);
    if (!r.ok) expect(r.fallo.mensaje).toBe('No se pudo.');
  });
});

describe('la sesión', () => {
  it('se adjunta cuando existe', async () => {
    leerSesion.mockReturnValue({ token: 'abc123' });
    let cabeceras: Record<string, string> = {};
    vi.stubGlobal('fetch', (_u: string, opciones: RequestInit) => {
      cabeceras = opciones.headers as Record<string, string>;
      return responder({ ok: true, data: { id: 'a', total: 1 } });
    });
    await pedir({ ruta: '/x', esquema });
    expect(cabeceras.Authorization).toBe('Bearer abc123');
  });

  it('no se adjunta en las rutas públicas', async () => {
    /* Sign-in and sign-up. A stale token on those would make a
       wrong password look like an expired session. */
    leerSesion.mockReturnValue({ token: 'abc123' });
    let cabeceras: Record<string, string> = {};
    vi.stubGlobal('fetch', (_u: string, opciones: RequestInit) => {
      cabeceras = opciones.headers as Record<string, string>;
      return responder({ ok: true, data: { id: 'a', total: 1 } });
    });
    await pedir({ ruta: '/api/auth/login', esquema, conSesion: false });
    expect(cabeceras.Authorization).toBeUndefined();
  });
});

describe('renovar la sesión, una sola vez', () => {
  it('un 401 se reintenta tras renovar', async () => {
    leerSesion.mockReturnValue({ token: 'viejo' });
    renovar.mockResolvedValue({ success: true, token: 'nuevo' });
    let llamadas = 0;
    vi.stubGlobal('fetch', () => {
      llamadas += 1;
      return llamadas === 1
        ? responder({ ok: false }, 401)
        : responder({ ok: true, data: { id: 'a', total: 1 } });
    });
    const r = await pedir({ ruta: '/x', esquema });
    expect(r.ok).toBe(true);
    expect(llamadas).toBe(2);
  });

  it('un segundo 401 NO vuelve a renovar', async () => {
    /* The loop this prevents: a route that answers 401 for a reason
       renewal cannot fix would retry forever. */
    leerSesion.mockReturnValue({ token: 'viejo' });
    renovar.mockResolvedValue({ success: true, token: 'nuevo' });
    let llamadas = 0;
    vi.stubGlobal('fetch', () => {
      llamadas += 1;
      return responder({ ok: false }, 401);
    });
    const r = await pedir({ ruta: '/x', esquema });
    expect(r.ok).toBe(false);
    expect(llamadas).toBe(2);
    expect(renovar).toHaveBeenCalledTimes(1);
  });

  it('una ruta pública no intenta renovar', async () => {
    leerSesion.mockReturnValue({ token: 'viejo' });
    vi.stubGlobal('fetch', () => responder({ ok: false }, 401));
    await pedir({ ruta: '/api/auth/login', esquema, conSesion: false });
    expect(renovar).not.toHaveBeenCalled();
  });
});

describe('data: null es una respuesta, no una ausencia', () => {
  it('un null legítimo llega como null, no como el sobre', async () => {
    /* «No question for you today» is how the error-of-the-day
       endpoint says there is nothing to show. Using `??` here would
       swallow that null and hand the whole envelope to a schema
       expecting the payload. */
    expect(desenvolver({ ok: true, data: null })).toBeNull();
  });

  it('una lista vacía tampoco se confunde con el sobre', async () => {
    expect(desenvolver({ ok: true, items: [] })).toEqual([]);
  });

  it('un cuerpo sin sobre llega tal cual', async () => {
    expect(desenvolver({ id: 'a' })).toEqual({ id: 'a' });
  });
});

describe('qué significa cada estado', () => {
  it.each([
    [401, 'sin_sesion'],
    [403, 'sin_sesion'],
    [429, 'sin_cuota'],
    [500, 'servidor'],
    [503, 'servidor'],
    [418, 'desconocido'],
  ])('%i es %s', (estado, esperado) => {
    expect(codigoPorEstado(estado)).toBe(esperado);
  });
});
