import { Boton, Marco, Tarjeta, Texto } from '@/shared/ui';
import {
  DESCARGA_APK,
  HAY_APK,
  LO_QUE_HACE,
  POR_QUE_NO_AQUI,
  SOLO_ANDROID,
} from '@/features/peaje/model/invitacion';

/**
 * The toll, explained by the one surface that cannot run it.
 *
 * This page exists because the product's central mechanic was
 * invisible on the web. Everything else ported — training, mock
 * exams, duels, review, the weekly plan — and the thing AICFES is
 * actually about appeared nowhere on the site.
 *
 * It does not reimplement the toll and does not pretend to. A
 * browser sees its own tab and nothing else: it cannot know
 * Instagram is open, and it cannot put itself in front of it. The
 * honest page says that and points at the app; a page that
 * promised to pause Instagram and then did not would be worse than
 * no page.
 *
 * It also does not duplicate the practice. Answering five
 * questions without the block in front of them is just practice,
 * and `/repaso` already does that — from the learner's own
 * mistakes, with the explanations, better than a toll without a
 * toll would.
 */
export default function Peaje() {
  return (
    <Marco>
      <div className="flex flex-col gap-6">
        <header className="flex flex-col gap-2">
          <Texto estilo="rotulo" como="p">
            La app
          </Texto>
          <Texto estilo="titulo-grande">Cobrarle a Instagram</Texto>
          <Texto estilo="cuerpo" className="max-w-lectura text-texto-apagado">
            La idea de AICFES en una línea: la app que te distrae sigue ahí, pero ahora cuesta
            cinco preguntas de lo que te está costando a ti.
          </Texto>
        </header>

        <div className="flex flex-col gap-3">
          {LO_QUE_HACE.map((p) => (
            <Tarjeta key={p.titulo} className="flex flex-col gap-1.5">
              <Texto estilo="cuerpo" como="h2" className="font-semibold">
                {p.titulo}
              </Texto>
              <Texto estilo="apoyo">{p.detalle}</Texto>
            </Tarjeta>
          ))}
        </div>

        {/* Said plainly, and not at the bottom in small print. A
            learner who reads «próximamente en la web» waits for
            something that is not coming. */}
        <Tarjeta variante="plana" className="flex flex-col gap-2">
          <Texto estilo="cuerpo" como="h2" className="font-semibold">
            {POR_QUE_NO_AQUI.titulo}
          </Texto>
          <Texto estilo="apoyo">{POR_QUE_NO_AQUI.detalle}</Texto>
          {/* So the paragraph above does not read as «la web es
              peor». Everything else works here. */}
          <Texto estilo="apoyo">{POR_QUE_NO_AQUI.loQueSiHay}</Texto>
        </Tarjeta>

        <Tarjeta variante="acento" className="flex flex-col gap-3">
          {HAY_APK ? (
            <>
              <Texto estilo="cuerpo" className="font-semibold text-acento-texto">
                Instálala y pruébalo
              </Texto>
              <Texto estilo="apoyo">{SOLO_ANDROID}</Texto>
              <div>
                <Boton a={DESCARGA_APK} ancho={false}>
                  Descargar para Android
                </Boton>
              </div>
            </>
          ) : (
            <>
              {/* No button while there is nothing to download.
                  `/releases/latest` currently answers 302 to an
                  empty list, and a learner who lands there does not
                  conclude «todavía no hay release» — they conclude
                  the app does not exist. */}
              <Texto estilo="cuerpo" className="font-semibold text-acento-texto">
                Todavía no está para descargar
              </Texto>
              <Texto estilo="apoyo">
                La app está terminada y en pruebas. Cuando se pueda instalar, el enlace aparece
                aquí.
              </Texto>
              <Texto estilo="apoyo">{SOLO_ANDROID}</Texto>
            </>
          )}
        </Tarjeta>

        {/* The way back to what does work, rather than leaving the
            page as a dead end about something unavailable. */}
        <div className="flex flex-wrap gap-2">
          <Boton a="/repaso" ancho={false} variante="contorno">
            Repasar mis errores
          </Boton>
          <Boton a="/jugar" ancho={false} variante="plano">
            Jugar
          </Boton>
        </div>
      </div>
    </Marco>
  );
}
