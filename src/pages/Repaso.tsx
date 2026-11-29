import { useMemo, useState } from 'react';
import { Layout } from '@/components/Layout';
import {
  Boton,
  Chip,
  Encabezado,
  EsqueletoLista,
  Explicacion,
  Opcion,
  Progreso,
  Tarjeta,
  Texto,
  Vacio,
} from '@/shared/ui';
import { NOMBRE_AREA, type Area, type Letra } from '@/shared/model/icfes';
import { useRepaso } from '@/features/repaso/hooks/useRepaso';
import { useRegistrarRepaso } from '@/features/repaso/hooks/useRegistrarRepaso';
import type { ErrorPendiente } from '@/features/repaso/api/esquemas';

/**
 * Reviewing mistakes.
 *
 * Two screens in one route, like the app: the first is a choice —
 * how many are left and in which area — and the second is the review
 * itself, one question at a time with nothing else on screen. They
 * are separate because they are different activities, and the listed
 * version that mixed them was reported as hard to concentrate in.
 *
 * Getting one right is what removes it from the list: the server
 * recomputes what is outstanding from the answers, so a correct one
 * stops appearing on the next read. Nothing here deletes anything.
 */

/** One mistake, answered. The click is the answer, as everywhere. */
function PreguntaDeRepaso({
  error,
  indice,
  total,
  alResponder,
  alSiguiente,
}: {
  error: ErrorPendiente;
  indice: number;
  total: number;
  alResponder: (elegida: Letra, acerto: boolean) => void;
  alSiguiente: () => void;
}) {
  const [elegida, setElegida] = useState<Letra | null>(null);
  const letras = Object.keys(error.opciones).sort() as Letra[];
  const acerto = elegida === error.respuesta_correcta;

  const responder = (letra: Letra) => {
    if (elegida !== null) return;
    setElegida(letra);
    alResponder(letra, letra === error.respuesta_correcta);
  };

  return (
    <div>
      <Encabezado materia={NOMBRE_AREA[error.area as Area]} cuenta={`${indice + 1} de ${total}`}>
        {/* How many times it was missed is why it is near the top. */}
        <Chip tono="fallo">
          {error.veces === 1 ? 'Lo fallaste 1 vez' : `Lo fallaste ${error.veces} veces`}
        </Chip>
      </Encabezado>

      <div className="mt-4">
        <Progreso hechas={indice} total={total} />
      </div>

      <Tarjeta className="mt-4" como="article">
        <Texto estilo="pregunta" como="h2">
          {error.pregunta}
        </Texto>
      </Tarjeta>

      <div
        role="radiogroup"
        aria-label={`Opciones de la pregunta ${indice + 1}`}
        className="mt-4 space-y-2.5"
      >
        {letras.map((letra) => (
          <Opcion
            key={letra}
            letra={letra}
            estado={
              elegida === null
                ? 'pendiente'
                : letra === error.respuesta_correcta
                  ? 'correcta'
                  : letra === elegida
                    ? 'fallada'
                    : 'apagada'
            }
            alTocar={elegida === null ? () => responder(letra) : undefined}
          >
            {error.opciones[letra]}
          </Opcion>
        ))}
      </div>

      {elegida !== null ? (
        <div className="mt-4 space-y-3">
          <Explicacion acerto={acerto}>
            {error.explicaciones?.[elegida] ?? 'Revisa la opción marcada en verde.'}
          </Explicacion>
          <Boton alTocar={alSiguiente}>
            {indice + 1 >= total ? 'Terminar' : 'Siguiente'}
          </Boton>
        </div>
      ) : null}
    </div>
  );
}

export default function Repaso() {
  const { datos, cargando, fallo, area, setArea, recargar } = useRepaso();
  const registrar = useRegistrarRepaso(recargar);
  const [enSesion, setEnSesion] = useState(false);
  const [indice, setIndice] = useState(0);

  const errores = datos?.pendientes ?? [];

  /**
   * The outstanding mistakes grouped by subject, with their counts.
   *
   * A row is a subject, not a topic. The app's reference design shows
   * topics — «Mitosis», «Funciones» — and the server does not send
   * one: `errorPendiente` carries `area` and nothing finer. Inventing
   * topic names here would put a label on screen that nothing behind
   * it can honour.
   */
  const porArea = useMemo(() => {
    const cuenta = new Map<Area, number>();
    for (const e of errores) {
      cuenta.set(e.area as Area, (cuenta.get(e.area as Area) ?? 0) + 1);
    }
    return [...cuenta.entries()]
      .map(([a, cuantos]) => ({ area: a, cuantos }))
      .sort((x, y) => y.cuantos - x.cuantos);
  }, [errores]);

  if (enSesion && errores.length > 0) {
    const error = errores[Math.min(indice, errores.length - 1)];
    return (
      <Layout enTarea>
        <PreguntaDeRepaso
          error={error}
          indice={indice}
          total={errores.length}
          alResponder={(elegida, acerto) =>
            registrar.mutate({
              itemId: error.itemId,
              area: error.area as Area,
              elegida,
              acerto,
            })
          }
          alSiguiente={() => {
            if (indice + 1 >= errores.length) {
              setEnSesion(false);
              setIndice(0);
              recargar();
            } else {
              setIndice((i) => i + 1);
            }
          }}
        />
      </Layout>
    );
  }

  return (
    <Layout>
      <Texto estilo="titulo-grande">Repaso</Texto>
      <Texto estilo="apoyo" className="mt-1.5">
        Lo que fallaste vuelve aquí hasta que lo saques bien.
      </Texto>

      {cargando ? (
        <div className="mt-6">
          <EsqueletoLista filas={3} />
        </div>
      ) : fallo ? (
        /* Not an empty list. A failed read and «nothing to review»
           look the same to a loading flag and mean opposite things:
           one is good news, the other is a problem we caused. */
        <Tarjeta className="mt-6" variante="plana">
          <Texto estilo="opcion" como="p">
            No pudimos cargar tu repaso
          </Texto>
          <Texto estilo="apoyo" className="mt-1">
            {fallo.mensaje}
          </Texto>
          <div className="mt-4">
            <Boton variante="contorno" alTocar={recargar} ancho={false}>
              Intentar de nuevo
            </Boton>
          </div>
        </Tarjeta>
      ) : errores.length === 0 ? (
        <div className="mt-6">
          <Vacio titulo="No tienes errores pendientes">
            Cuando falles una pregunta aparece aquí, y se va cuando la saques bien.
          </Vacio>
        </div>
      ) : (
        <>
          <div className="mt-6 flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => setArea(null)}
              aria-pressed={area === null}
              className={`min-h-control rounded-pildora px-4 text-[13px] font-semibold outline-none transition-colors focus-visible:ring-2 focus-visible:ring-foco focus-visible:ring-offset-2 focus-visible:ring-offset-fondo ${
                area === null
                  ? 'bg-acento text-sobre-acento'
                  : 'bg-capa-alta text-texto-apagado hover:text-texto'
              }`}
            >
              Todas
            </button>
            {porArea.map((t) => (
              <button
                key={t.area}
                type="button"
                onClick={() => setArea(t.area)}
                aria-pressed={area === t.area}
                className={`min-h-control rounded-pildora px-4 text-[13px] font-semibold outline-none transition-colors focus-visible:ring-2 focus-visible:ring-foco focus-visible:ring-offset-2 focus-visible:ring-offset-fondo ${
                  area === t.area
                    ? 'bg-acento text-sobre-acento'
                    : 'bg-capa-alta text-texto-apagado hover:text-texto'
                }`}
              >
                {NOMBRE_AREA[t.area]} · {t.cuantos}
              </button>
            ))}
          </div>

          <Tarjeta className="mt-4" variante="acento">
            <Texto estilo="cifra" como="p">
              {errores.length}
            </Texto>
            <Texto estilo="rotulo" como="p" className="mt-0.5">
              {errores.length === 1 ? 'pregunta pendiente' : 'preguntas pendientes'}
            </Texto>
            {datos?.resumen.corregidos ? (
              <Texto estilo="apoyo" className="mt-2">
                Ya corregiste {datos.resumen.corregidos}.
              </Texto>
            ) : null}
          </Tarjeta>

          <div className="mt-4">
            <Boton
              alTocar={() => {
                setIndice(0);
                setEnSesion(true);
              }}
            >
              Empezar el repaso
            </Boton>
          </div>
        </>
      )}
    </Layout>
  );
}
