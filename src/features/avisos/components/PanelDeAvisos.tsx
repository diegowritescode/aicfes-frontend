import { Aviso, Boton, Esqueleto, Interruptor, Tarjeta, Texto } from '@/shared/ui';
import { useAvisos } from '../hooks/useAvisos';

/**
 * The notification switches.
 *
 * Four of them, not one. Somebody who wants to know a rival
 * answered does not necessarily want a study nudge every evening,
 * and when the only control is a single switch, the way to stop the
 * nudge is to turn everything off.
 *
 * Each state of the browser gets its own answer, because conflating
 * them produces a screen that lies:
 *
 *  - no support: say so, offer the app.
 *  - server not configured: say so plainly; it is not their fault
 *    and not something they can fix.
 *  - blocked: **do not show the switches.** The browser will not
 *    prompt again, so a switch here would silently do nothing. The
 *    only honest thing is to say where the setting lives.
 *  - otherwise: the switches, and the first one turned on is what
 *    triggers the browser's prompt.
 */
export function PanelDeAvisos() {
  const {
    estado,
    preferencia,
    cargando,
    fallo,
    trabajando,
    cambiar,
    cambiarHora,
    olvidarEsteNavegador,
    probar,
    recargar,
  } = useAvisos();

  if (cargando) return <Esqueleto className="h-40" />;

  if (fallo && !preferencia) {
    return (
      <div className="flex flex-col items-start gap-3">
        <Aviso mensaje="No pudimos cargar tus avisos." detalle={fallo} />
        <Boton variante="contorno" ancho={false} alTocar={() => void recargar()}>
          Reintentar
        </Boton>
      </div>
    );
  }

  if (estado === 'sin-soporte') {
    return (
      <Tarjeta className="flex flex-col gap-2">
        <Texto estilo="opcion" como="h3">
          Este navegador no puede avisarte
        </Texto>
        <Texto estilo="apoyo">
          Los avisos necesitan un navegador que los soporte. En Chrome o Firefox sí funciona, y
          en la app de Android te avisamos siempre.
        </Texto>
      </Tarjeta>
    );
  }

  if (estado === 'sin-servidor') {
    return (
      <Tarjeta className="flex flex-col gap-2">
        <Texto estilo="opcion" como="h3">
          Los avisos todavía no están listos
        </Texto>
        <Texto estilo="apoyo">
          Nos falta terminar de configurarlos de nuestro lado. No es nada que puedas hacer tú.
        </Texto>
      </Tarjeta>
    );
  }

  if (estado === 'bloqueado') {
    return (
      <Tarjeta className="flex flex-col gap-2">
        <Texto estilo="opcion" como="h3">
          Bloqueaste los avisos en este navegador
        </Texto>
        {/* No switch here, deliberately. The browser will not prompt
            a second time, so a switch would do nothing when pressed
            — and a control that silently fails is worse than its
            absence. */}
        <Texto estilo="apoyo">
          Para volver a permitirlos, toca el candado junto a la dirección de esta página y
          cambia las notificaciones a «Permitir». Desde aquí no podemos pedírtelo otra vez.
        </Texto>
      </Tarjeta>
    );
  }

  if (!preferencia) return null;

  return (
    <div className="flex flex-col gap-3">
      <Tarjeta className="flex flex-col gap-4">
        <Interruptor
          valor={preferencia.duelos}
          alCambiar={(v) => void cambiar('duelos', v)}
          deshabilitado={trabajando}
          etiqueta="Cuando te reten a un duelo o tu rival ya haya jugado"
        />
        <Interruptor
          valor={preferencia.amigos}
          alCambiar={(v) => void cambiar('amigos', v)}
          deshabilitado={trabajando}
          etiqueta="Cuando alguien quiera ser tu amigo"
        />
        <div className="flex flex-col gap-2">
          <Interruptor
            valor={preferencia.recordatorio}
            alCambiar={(v) => void cambiar('recordatorio', v)}
            deshabilitado={trabajando}
            etiqueta="Un recordatorio para estudiar, una vez al día"
          />
          {/* The honest limit, on its own line and always visible —
              not only once it is switched on. A learner who turns
              this on, closes the laptop and hears nothing concludes
              the app is broken. It also happens to be the best
              argument for installing the APK. */}
          <Texto estilo="apoyo">
            Solo te llega si tienes el navegador abierto. En la app de Android te llega
            siempre, aunque tengas el celular guardado.
          </Texto>
        </div>

        {preferencia.recordatorio ? (
          <label className="flex items-center justify-between gap-3">
            <Texto estilo="cuerpo">A qué hora</Texto>
            <select
              value={preferencia.horaLocal}
              disabled={trabajando}
              onChange={(e) => void cambiarHora(Number(e.target.value))}
              className="min-h-control rounded-medio border border-borde-control bg-capa px-3 text-[15px] text-texto outline-none focus-visible:ring-2 focus-visible:ring-foco"
            >
              {Array.from({ length: 24 }, (_, h) => (
                <option key={h} value={h}>
                  {String(h).padStart(2, '0')}:00
                </option>
              ))}
            </select>
          </label>
        ) : null}
      </Tarjeta>

      {fallo ? <Aviso mensaje="No pudimos guardar el cambio." detalle={fallo} /> : null}

      {estado === 'concedido' ? (
        <div className="flex flex-wrap gap-2">
          {/* «It is on» and «they actually arrive on this machine»
              are different facts and look identical from here. */}
          <Boton variante="contorno" ancho={false} alTocar={() => void probar()}>
            Mandarme uno de prueba
          </Boton>
          <Boton
            variante="plano"
            ancho={false}
            alTocar={() => void olvidarEsteNavegador()}
            deshabilitado={trabajando}
          >
            Dejar de avisarme aquí
          </Boton>
        </div>
      ) : null}
    </div>
  );
}
