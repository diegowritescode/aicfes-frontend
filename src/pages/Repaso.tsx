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
import { materiasConErrores, pendientesDe } from '@/features/repaso/model/cuentas';
import { useRegistrarRepaso } from '@/features/repaso/hooks/useRegistrarRepaso';
import type { ErrorPendiente } from '@/features/repaso/api/esquemas';
import { ModalTutoria } from '@/components/examen/ModalTutoria';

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
  /* Abrir la tutoría al fallar es el punto del repaso: una pregunta que
     ya falló antes no se corrige volviendo a marcar, sino entendiendo
     por qué. El tutor pide que defienda la opción que eligió —no le da
     la correcta— así que repasar es pensarla de nuevo, no adivinar. */
  const [tutoriaAbierta, setTutoriaAbierta] = useState(false);
  const letras = Object.keys(error.opciones).sort() as Letra[];
  const acerto = elegida === error.respuesta_correcta;

  const responder = (letra: Letra) => {
    if (elegida !== null) return;
    setElegida(letra);
    const acierto = letra === error.respuesta_correcta;
    alResponder(letra, acierto);
    /* Solo al fallar, y automático: es la decisión de producto para el
       repaso. Acertar aquí ya cierra el ciclo; fallar de nuevo es la
       señal de que falta entendimiento, no otro intento a ciegas. */
    if (!acierto) setTutoriaAbierta(true);
  };

  const reintentar = () => {
    /* Volver a la misma pregunta, opciones vivas de nuevo. El registro
       del fallo ya se envió en el primer intento: lo que el estudiante
       sabía antes de hablar con el tutor es la medida honesta y no se
       reescribe. */
    setTutoriaAbierta(false);
    setElegida(null);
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
          {/* Reabrir el tutor tras cerrarlo. El hilo se guarda por
              estudiante e ítem, así que volver no empieza de cero: sigue
              donde quedó. Solo cuando falló; acertar no necesita tutor. */}
          {!acerto ? (
            <Boton variante="contorno" alTocar={() => setTutoriaAbierta(true)}>
              Entender esto mejor
            </Boton>
          ) : null}
          <Boton alTocar={alSiguiente}>
            {indice + 1 >= total ? 'Terminar' : 'Siguiente'}
          </Boton>
        </div>
      ) : null}

      {tutoriaAbierta && elegida !== null ? (
        <ModalTutoria
          itemId={error.itemId}
          opcionElegida={elegida}
          /* Solo lo necesario para releer la pregunta. La respuesta
              correcta NO va entre estos campos: el tutor existe para que
              la piense de nuevo, no para dársela. El repaso aún no
              muestra figuras, así que no se declara ninguna. */
          pregunta={{
            area: error.area as Area,
            contexto: error.contexto ?? undefined,
            pregunta: error.pregunta,
            opciones: error.opciones,
            tieneFigura: false,
          }}
          onSaltar={() => setTutoriaAbierta(false)}
          onReintentar={reintentar}
        />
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

  /* Ambas cuentas viven en `model/cuentas.ts`, probadas con los
     números reales de la cuenta donde apareció el defecto. La
     página las lee; no las recalcula. */
  const porArea = useMemo(() => materiasConErrores(datos ?? null), [datos]);

  /* The number to show: this subject's total when one is selected,
     everything otherwise. Both come from `resumen`, so neither is
     the page size. */
  const pendientesReales = pendientesDe(datos ?? null, area);

  if (enSesion && errores.length > 0) {
    const error = errores[Math.min(indice, errores.length - 1)];
    return (
      <Layout enTarea>
        {/* `key` por ítem: sin ella React reutiliza esta instancia al
            avanzar, y su estado local `elegida` sobrevive. El efecto que
            se veía: la pregunta 2 salía ya respondida con la letra que se
            marcó en la 1. Cada pregunta es una tarea nueva, así que debe
            montar limpia. */}
        <PreguntaDeRepaso
          key={error.itemId}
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
            {/* The real total, not the size of the page.

                This read `errores.length`, which is however many
                questions the server chose to send — capped at 20.
                A learner with 53 outstanding was told «20 preguntas
                pendientes», and the number did not move as they
                cleared them, because clearing one just let the next
                one into the page.

                When a subject is selected the figure is that
                subject's total, which is what the chip says too. */}
            <Texto estilo="cifra" como="p">
              {pendientesReales}
            </Texto>
            <Texto estilo="rotulo" como="p" className="mt-0.5">
              {pendientesReales === 1 ? 'pregunta pendiente' : 'preguntas pendientes'}
            </Texto>
            {/* When the session cannot hold them all, say so here
                rather than letting the learner count. Promising 53
                and handing over 50 is a small lie that costs trust
                on a screen whose whole job is an honest number. */}
            {errores.length < pendientesReales ? (
              <Texto estilo="apoyo" className="mt-2">
                Esta sesión trae {errores.length}. Las demás te esperan después.
              </Texto>
            ) : null}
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
