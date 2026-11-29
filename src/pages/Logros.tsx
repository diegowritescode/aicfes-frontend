import { Layout } from '@/components/Layout';
import { Boton, Cifra, EsqueletoLista, Tarjeta, Texto, Vacio } from '@/shared/ui';
import { useLogros } from '@/features/panel/hooks/usePanel';

/**
 * What the learner has earned, and what is close.
 *
 * Read-only, which is the whole reason it comes before duels: the
 * endpoint already answers 200 and nothing here can be got wrong in
 * a way that loses work.
 *
 * Earned ones first, then the ones in progress by how close they
 * are. A list in a fixed order buries the one achievement that is
 * two questions away, which is the only one that changes behaviour
 * today.
 *
 * The evidence on gamification is thin — g = 0,340 with a confidence
 * interval that includes zero, and g = 0,01 in learners this age —
 * so this screen is a record of what happened, not a lever. It never
 * nags and it never shows a locked achievement as a failure.
 */
export default function Logros() {
  const { logros, cargando, fallo, recargar } = useLogros();

  /* `null` until it loads, which is not the same as an empty list:
     one means «we do not know yet» and the other «you have none».
     The screen below tells them apart. */
  const lista = logros ?? [];
  const ganados = lista.filter((l) => l.achievedAt !== null);
  const enCurso = lista
    .filter((l) => l.achievedAt === null)
    .sort((a, b) => b.progress / Math.max(1, b.target) - a.progress / Math.max(1, a.target));

  return (
    <Layout>
      <Texto estilo="titulo-grande">Logros</Texto>
      <Texto estilo="apoyo" className="mt-1.5">
        Lo que llevas conseguido, y lo que está cerca.
      </Texto>

      {cargando ? (
        <div className="mt-6">
          <EsqueletoLista filas={4} />
        </div>
      ) : fallo ? (
        /* Not an empty list. «We could not load this» and «you have
           none» are different things, and a zero here would be a
           claim about the learner that may be false. */
        <Tarjeta className="mt-6" variante="plana">
          <Texto estilo="opcion" como="p">
            No pudimos cargar tus logros
          </Texto>
          <Texto estilo="apoyo" className="mt-1">
            {fallo.mensaje}
          </Texto>
          <div className="mt-4">
            <Boton variante="contorno" alTocar={() => void recargar()} ancho={false}>
              Intentar de nuevo
            </Boton>
          </div>
        </Tarjeta>
      ) : lista.length === 0 ? (
        <div className="mt-6">
          <Vacio titulo="Todavía no hay logros que mostrar">
            Aparecen cuando empieces a estudiar.
          </Vacio>
        </div>
      ) : (
        <>
          <Tarjeta className="mt-6" variante="acento">
            <Cifra valor={`${ganados.length} de ${lista.length}`} unidad="logros" />
          </Tarjeta>

          {ganados.length > 0 ? (
            <section className="mt-6">
              <Texto estilo="rotulo" como="h2">
                Conseguidos
              </Texto>
              <ul className="mt-2 space-y-2.5">
                {ganados.map((l) => (
                  <li key={l.id}>
                    <Tarjeta>
                      <div className="flex items-start justify-between gap-3">
                        <div className="min-w-0">
                          <Texto estilo="opcion" como="p">
                            {l.title}
                          </Texto>
                          <Texto estilo="apoyo" className="mt-0.5">
                            {l.description}
                          </Texto>
                        </div>
                        <span aria-hidden="true" className="shrink-0 text-ganado">
                          ✓
                        </span>
                      </div>
                    </Tarjeta>
                  </li>
                ))}
              </ul>
            </section>
          ) : null}

          {enCurso.length > 0 ? (
            <section className="mt-6">
              <Texto estilo="rotulo" como="h2">
                En camino
              </Texto>
              <ul className="mt-2 space-y-2.5">
                {enCurso.map((l) => (
                  <li key={l.id}>
                    <Tarjeta variante="plana">
                      <Texto estilo="opcion" como="p">
                        {l.title}
                      </Texto>
                      <Texto estilo="apoyo" className="mt-0.5">
                        {l.description}
                      </Texto>
                      <div className="mt-3 flex items-center gap-3">
                        <div
                          className="h-2 flex-1 overflow-hidden rounded-pildora bg-capa"
                          role="progressbar"
                          aria-valuenow={l.progress}
                          aria-valuemin={0}
                          aria-valuemax={l.target}
                          aria-label={l.title}
                        >
                          <div
                            className="h-full bg-acento"
                            style={{
                              width: `${Math.min(100, (l.progress / Math.max(1, l.target)) * 100)}%`,
                            }}
                          />
                        </div>
                        <Texto estilo="apoyo" como="span" className="shrink-0 tabular-nums">
                          {l.progress} / {l.target}
                        </Texto>
                      </div>
                    </Tarjeta>
                  </li>
                ))}
              </ul>
            </section>
          ) : null}
        </>
      )}
    </Layout>
  );
}
