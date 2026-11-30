import { Marco, Aviso, Boton, Esqueleto, Tarjeta, Texto, Vacio } from '@/shared/ui';
import { usePanel } from '@/features/panel/hooks/usePanel';
import { misionesPendientes } from '@/features/panel/model/reglas';
import type { Mision } from '@/features/panel/api/esquemas';

/**
 * Today's challenges, with room.
 *
 * In the app these were three cards crushed between the weekly
 * report and the achievements, capped at three by a `slice(0, 3)`
 * because there was nowhere to put more. On a screen of their own
 * the cap is gone, and the finished ones appear too — crossed off
 * rather than hidden, because a list that silently drops what you
 * did looks like a list you are making no progress on.
 */
export default function Retos() {
  const { panel, cargando, fallo, recargar } = usePanel();

  const pendientes = panel ? misionesPendientes(panel) : [];
  const hechas = panel
    ? panel.missions.items.filter((m) => !pendientes.some((p) => p.id === m.id))
    : [];

  return (
    <Marco forma="lectura">
      <div className="flex flex-col gap-6">
        <div className="flex flex-col gap-1">
          <Texto estilo="titulo-grande" como="h1">
            Retos de hoy
          </Texto>
          <Texto estilo="apoyo">Se renuevan cada día.</Texto>
        </div>

        {fallo ? (
          <div className="flex flex-col items-start gap-3">
            <Aviso
              mensaje="No pudimos cargar tus retos."
              detalle="Es un problema nuestro, no tuyo. Vuelve a intentar."
            />
            <Boton variante="contorno" ancho={false} alTocar={() => void recargar()}>
              Reintentar
            </Boton>
          </div>
        ) : null}

        {cargando && !panel ? (
          <div className="flex flex-col gap-3">
            <Esqueleto className="h-24" />
            <Esqueleto className="h-24" />
          </div>
        ) : null}

        {/* «Al día» and not an empty screen. Finishing everything is
            the good outcome and should read like one. */}
        {panel && pendientes.length === 0 && hechas.length === 0 ? (
          <Vacio titulo="Hoy no hay retos">
            Vuelve mañana, o practica por tu cuenta mientras tanto.
          </Vacio>
        ) : null}

        {panel && pendientes.length === 0 && hechas.length > 0 ? (
          <Tarjeta className="flex flex-col items-start gap-3">
            <Texto estilo="rotulo" como="h2">
              Terminaste todo lo de hoy
            </Texto>
            <Texto estilo="apoyo">
              {hechas.length === 1 ? 'Un reto' : `${hechas.length} retos`} completados. Vuelve
              mañana por los siguientes.
            </Texto>
            <Boton a="/generacion-especializada" ancho={false}>
              Seguir practicando
            </Boton>
          </Tarjeta>
        ) : null}

        {pendientes.length > 0 ? (
          <div className="flex flex-col gap-3">
            {pendientes.map((m) => (
              <TarjetaDeReto key={m.id} mision={m} />
            ))}
          </div>
        ) : null}

        {hechas.length > 0 && pendientes.length > 0 ? (
          <div className="flex flex-col gap-3">
            <Texto estilo="rotulo" como="h2">
              Ya los hiciste
            </Texto>
            {hechas.map((m) => (
              <TarjetaDeReto key={m.id} mision={m} hecha />
            ))}
          </div>
        ) : null}
      </div>
    </Marco>
  );
}

function TarjetaDeReto({ mision, hecha = false }: { mision: Mision; hecha?: boolean }) {
  /* Clamped: a server that reports more progress than the target
     would otherwise draw a bar past its own end. */
  const fraccion =
    mision.target > 0 ? Math.min(1, Math.max(0, mision.progress / mision.target)) : 0;

  return (
    <Tarjeta className="flex flex-col gap-2">
      <div className="flex items-baseline justify-between gap-4">
        <Texto estilo="opcion" como="h3" className={hecha ? 'text-texto-apagado' : undefined}>
          {mision.title}
        </Texto>
        <Texto estilo="apoyo">+{mision.xpReward} XP</Texto>
      </div>
      {hecha ? (
        <Texto estilo="apoyo" className="text-ganado">
          Completado
        </Texto>
      ) : (
        <>
          <div
            className="h-1.5 overflow-hidden rounded-pildora bg-capa-alta"
            role="progressbar"
            aria-label={`${mision.title}: ${mision.progress} de ${mision.target}`}
            aria-valuenow={mision.progress}
            aria-valuemin={0}
            aria-valuemax={mision.target}
          >
            <div
              className="h-full rounded-pildora bg-acento"
              style={{ width: `${fraccion * 100}%` }}
            />
          </div>
          <Texto estilo="apoyo">
            {mision.progress} de {mision.target}
          </Texto>
        </>
      )}
    </Tarjeta>
  );
}
