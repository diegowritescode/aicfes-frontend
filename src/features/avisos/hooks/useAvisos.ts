import { useCallback, useEffect, useState } from 'react';
import {
  borrarSuscripcion,
  guardarPreferencia,
  guardarSuscripcion,
  leerConfigDeAvisos,
  mandarmeUnaPrueba,
} from '../api/peticiones';
import type { PreferenciaDeAvisos } from '../api/esquemas';
import { clavePublicaABytes, estadoDeAvisos, type EstadoDeAvisos } from '../model/soporte';

/**
 * Browser notifications, from the screen's point of view.
 *
 * **The permission prompt fires in exactly one place:** when
 * somebody turns the first switch on. Never on load, never on a
 * route change. The browser allows a site to ask once — after
 * «Block» there is no second prompt and the only way back is the
 * browser's own settings, which a 17-year-old will not go looking
 * for. Asking before the learner knows what is being asked is how
 * that «Block» happens.
 *
 * The permission and the preference are two different things and
 * both are needed. The permission lives in the browser and covers
 * every kind of notification; the preference lives on the server
 * and says which kinds. Turning a switch off leaves the permission
 * alone — revoking it would mean the learner cannot turn anything
 * back on without going into browser settings.
 */
export function useAvisos() {
  const [estado, setEstado] = useState<EstadoDeAvisos | null>(null);
  const [clavePublica, setClavePublica] = useState<string | null>(null);
  const [preferencia, setPreferencia] = useState<PreferenciaDeAvisos | null>(null);
  const [cargando, setCargando] = useState(true);
  const [fallo, setFallo] = useState<string | null>(null);
  const [trabajando, setTrabajando] = useState(false);

  const cargar = useCallback(async () => {
    const r = await leerConfigDeAvisos();
    if (!r.ok) {
      /* Null, not a default. «Everything off» and «we could not ask»
         look identical on a settings screen and mean opposite
         things: one is a choice the learner made. */
      setFallo(r.fallo.mensaje);
      setEstado(null);
      setPreferencia(null);
      setCargando(false);
      return;
    }
    setFallo(null);
    setClavePublica(r.datos.clavePublica);
    setPreferencia(r.datos.preferencia);
    setEstado(estadoDeAvisos(r.datos.configurado));
    setCargando(false);
  }, []);

  useEffect(() => {
    void cargar();
  }, [cargar]);

  /**
   * Make sure this browser has permission AND a live subscription,
   * asking only for what is missing.
   *
   * Both halves, every time a switch is turned on. The permission
   * is asked for once — `requestPermission` resolves immediately
   * with the existing answer when there is one, so calling it on an
   * already-granted browser shows no prompt. The subscription is
   * the half that was missing before, and it can vanish on its own:
   * browsers drop them, and clearing site data removes the
   * subscription while leaving the permission granted.
   */
  const asegurarSuscripcion = useCallback(async (): Promise<boolean> => {
    if (!clavePublica) return false;

    /* No prompt when the answer is already known; the browser
       resolves with the stored one. */
    const permiso = await Notification.requestPermission();
    if (permiso !== 'granted') {
      /* A refusal is recorded so the screen can say «lo bloqueaste»
         instead of offering the switch again. There is no second
         prompt to offer. */
      setEstado(permiso === 'denied' ? 'bloqueado' : 'sin-pedir');
      return false;
    }

    const registro = await navigator.serviceWorker.register('/sw.js');
    /* `ready` and not the register() promise: the worker has to be
       active before `pushManager` works, and a freshly registered
       one is still installing. */
    await navigator.serviceWorker.ready;

    const yaHay = await registro.pushManager.getSubscription();
    const sus =
      yaHay ??
      (await registro.pushManager.subscribe({
        /* Required by every browser now: a subscription that could
           deliver a silent push is refused outright. */
        userVisibleOnly: true,
        applicationServerKey: clavePublicaABytes(clavePublica),
      }));

    const r = await guardarSuscripcion(sus.toJSON());
    if (!r.ok) {
      setFallo(r.fallo.mensaje);
      return false;
    }

    setEstado('concedido');
    return true;
  }, [clavePublica]);

  /**
   * Turn one kind of notification on or off.
   *
   * Turning the first one ON is what triggers the browser prompt.
   * If the learner refuses, nothing is saved — a preference that
   * says «sí» while the browser says «no» is a switch that lies.
   */
  const cambiar = useCallback(
    async (clave: keyof Omit<PreferenciaDeAvisos, 'horaLocal'>, valor: boolean) => {
      setTrabajando(true);
      try {
        /* Checked on every turn-on, not only when the permission is
           missing.

           The bug this replaces, found by measuring rather than
           reading: the condition was `estado !== 'concedido'`, so
           anybody whose browser had already granted the permission
           skipped subscription entirely. The switch saved as `true`
           on the server, the screen showed it on, and no
           notification could ever arrive — there was no
           subscription for the server to send to. Exactly the
           «switch that lies» this screen is built to avoid.

           Granted permission and a live subscription are different
           facts. A subscription also disappears on its own: the
           browser can drop it, and clearing site data removes it
           while leaving the permission alone. */
        if (valor) {
          const bien = await asegurarSuscripcion();
          if (!bien) return;
        }

        const r = await guardarPreferencia({ [clave]: valor });
        if (!r.ok) {
          setFallo(r.fallo.mensaje);
          return;
        }
        setFallo(null);
        setPreferencia(r.datos.preferencia);
      } finally {
        setTrabajando(false);
      }
    },
    [estado, asegurarSuscripcion],
  );

  const cambiarHora = useCallback(async (horaLocal: number) => {
    setTrabajando(true);
    try {
      const r = await guardarPreferencia({ horaLocal });
      if (r.ok) setPreferencia(r.datos.preferencia);
      else setFallo(r.fallo.mensaje);
    } finally {
      setTrabajando(false);
    }
  }, []);

  /**
   * Forget this browser.
   *
   * The permission stays granted on purpose: revoking it is not
   * something a page can do anyway, and a learner who silences one
   * machine should be able to turn it back on there without going
   * into browser settings.
   */
  const olvidarEsteNavegador = useCallback(async () => {
    setTrabajando(true);
    try {
      const registro = await navigator.serviceWorker.getRegistration('/sw.js');
      const sus = await registro?.pushManager.getSubscription();
      if (sus) {
        await borrarSuscripcion(sus.endpoint);
        await sus.unsubscribe();
      }
      await guardarPreferencia({
        duelos: false,
        amigos: false,
        informe: false,
        recordatorio: false,
      });
      await cargar();
    } finally {
      setTrabajando(false);
    }
  }, [cargar]);

  const probar = useCallback(async () => {
    const r = await mandarmeUnaPrueba();
    if (!r.ok) setFallo(r.fallo.mensaje);
  }, []);

  return {
    estado,
    preferencia,
    cargando,
    fallo,
    trabajando,
    cambiar,
    cambiarHora,
    olvidarEsteNavegador,
    probar,
    recargar: cargar,
  };
}
