import { Layout } from '@/components/Layout';
import { Boton, Esqueleto, Texto } from '@/shared/ui';
import { ErrorDelDiaConectado } from '@/features/panel/components/ErrorDelDiaConectado';

/**
 * One question, from what this learner already got wrong.
 *
 * Its own route as well as a card on the dashboard, because thirty
 * seconds is the whole proposition: a learner who opens this link
 * has decided to do exactly one thing, and a dashboard around it is
 * four other things competing.
 *
 * **It does not read the query itself.** An earlier version called
 * `useErrorDelDia` here to decide what to render, and that undid the
 * freeze inside the card: answering makes the server reply `null`,
 * so the page swapped the card — explanation and all — for «Hoy no
 * hay pregunta» the moment the learner picked an option. They
 * answered and never found out why they were wrong, which is the
 * only reason this screen exists.
 *
 * Measured in a browser, not reasoned about: the guard that reads
 * the container's source saw a correct freeze and said nothing,
 * because the bug was in the screen around it.
 */
export default function PreguntaDelDia() {
  return (
    <Layout>
      <Texto estilo="titulo-grande">Pregunta del día</Texto>

      <div className="mt-6">
        <ErrorDelDiaConectado
          alNoHaber={(motivo) =>
            motivo === 'cargando' ? (
              <div className="space-y-3">
                <Esqueleto className="h-24" />
                <Esqueleto className="h-[60px]" />
                <Esqueleto className="h-[60px]" />
              </div>
            ) : (
              <div>
                <Texto estilo="titulo" como="h2">
                  Hoy no hay pregunta
                </Texto>
                <Texto estilo="apoyo" className="mt-2">
                  {motivo === 'ya-respondida'
                    ? 'Ya la respondiste. Mañana hay otra.'
                    : 'Aparece cuando falles alguna. Entrena un rato y vuelve.'}
                </Texto>
                <div className="mt-5">
                  <Boton a="/generacion-especializada" ancho={false}>
                    Entrenar
                  </Boton>
                </div>
              </div>
            )
          }
        />
      </div>
    </Layout>
  );
}
