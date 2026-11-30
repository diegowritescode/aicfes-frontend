import { Marco, Aviso, Boton, Esqueleto, Tarjeta, Texto } from '@/shared/ui';
import { NOMBRE_AREA } from '@/shared/model/icfes';
import { usePanel } from '@/features/panel/hooks/usePanel';
import { areaMasFloja, filasDeArea, type FilaArea } from '@/features/panel/model/reglas';

/**
 * The five subjects, and where this learner stands in each.
 *
 * A route of its own rather than a block on the dashboard, which is
 * the move the app already made: eight sections stacked down one
 * scroll meant everything was on screen and nothing was findable.
 *
 * It ends in a button. A learner who reads that their weakest
 * subject is physics and is then offered nothing has been informed
 * and not helped.
 */
export default function Materias() {
  const { panel, cargando, fallo, recargar } = usePanel();

  const filas = panel ? filasDeArea(panel) : [];
  const floja = panel ? areaMasFloja(panel) : null;

  return (
    <Marco forma="lectura">
      <div className="flex flex-col gap-6">
        <div className="flex flex-col gap-1">
          <Texto estilo="titulo-grande" como="h1">
            Mis materias
          </Texto>
          <Texto estilo="apoyo">Cómo vas en cada una de las cinco.</Texto>
        </div>

        {fallo ? (
          <div className="flex flex-col items-start gap-3">
            <Aviso
              mensaje="No pudimos cargar tus materias."
              detalle="Es un problema nuestro, no tuyo. Vuelve a intentar."
            />
            <Boton variante="contorno" ancho={false} alTocar={() => void recargar()}>
              Reintentar
            </Boton>
          </div>
        ) : null}

        {/* A skeleton, not a zero. Nine screens of this app once
            painted a confident 0% where the honest answer was «we do
            not know yet» — and `cargando` goes false on failure as
            well as on success, so both states are checked. */}
        {cargando && !panel ? (
          <div className="flex flex-col gap-3">
            <Esqueleto className="h-20" />
            <Esqueleto className="h-20" />
            <Esqueleto className="h-20" />
          </div>
        ) : null}

        {panel ? (
          <>
            <div className="flex flex-col gap-3">
              {filas.map((f) => (
                <FilaDeMateria key={f.area} fila={f} />
              ))}
            </div>

            {/* The one decision this screen can make for the learner.
                Absent when nothing is measured and when everything is
                above 85%: naming a weakest subject in either case is
                a complaint, not a finding. */}
            {floja ? (
              <Tarjeta className="flex flex-col items-start gap-3">
                <div className="flex flex-col gap-1">
                  <Texto estilo="rotulo" como="h2">
                    Empieza por {NOMBRE_AREA[floja.area]}
                  </Texto>
                  <Texto estilo="apoyo">
                    Es donde menos estás acertando: {floja.porcentaje}% de {floja.preguntas}{' '}
                    {floja.preguntas === 1 ? 'pregunta' : 'preguntas'}.
                  </Texto>
                </div>
                <Boton a="/generacion-especializada" ancho={false}>
                  Practicar {NOMBRE_AREA[floja.area]}
                </Boton>
              </Tarjeta>
            ) : null}
          </>
        ) : null}
      </div>
    </Marco>
  );
}

/**
 * One subject's row.
 *
 * An unmeasured subject says so in words and draws no bar. Both it
 * and a subject answered badly used to render as 0% with an empty
 * bar, so a learner who failed one English question could not tell
 * it had been recorded — the exact bug `reglas.ts` exists to stop.
 */
function FilaDeMateria({ fila }: { fila: FilaArea }) {
  const nombre = NOMBRE_AREA[fila.area];

  if (!fila.medida) {
    return (
      <Tarjeta className="flex items-center justify-between gap-4">
        <Texto estilo="opcion" como="h3">
          {nombre}
        </Texto>
        <Texto estilo="apoyo">Sin empezar</Texto>
      </Tarjeta>
    );
  }

  return (
    <Tarjeta className="flex flex-col gap-2">
      <div className="flex items-baseline justify-between gap-4">
        <Texto estilo="opcion" como="h3">
          {nombre}
        </Texto>
        <Texto estilo="opcion">{fila.porcentaje}%</Texto>
      </div>
      <div
        className="h-1.5 overflow-hidden rounded-pildora bg-capa-alta"
        role="progressbar"
        aria-label={`${nombre}: ${fila.porcentaje}% de aciertos`}
        aria-valuenow={fila.porcentaje}
        aria-valuemin={0}
        aria-valuemax={100}
      >
        {/* A width percentage is the one thing allowed inline: there
            is no class for a computed fraction. */}
        <div className="h-full rounded-pildora bg-acento" style={{ width: `${fila.porcentaje}%` }} />
      </div>
      <Texto estilo="apoyo">
        {fila.aciertos} de {fila.preguntas} {fila.preguntas === 1 ? 'pregunta' : 'preguntas'}
      </Texto>
    </Tarjeta>
  );
}
