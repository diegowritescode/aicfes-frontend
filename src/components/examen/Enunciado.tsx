import { IcfesItem, AREA_LABELS } from '@/types/icfes';
import { QuestionFigure } from '@/components/QuestionFigure';
import { Contexto, Tarjeta, Texto } from '@/shared/ui';

/**
 * The question stem: subject, context, figure, question.
 *
 * The collapsing context is `shared/ui`'s `Contexto` now. This file
 * had its own copy — a `line-clamp` with a «Ver todo el texto»
 * button — and the app had another, so the same decision was being
 * maintained in three places and drifting in all of them.
 *
 * What the old version got right and is kept:
 *
 *  - No scroll area. A nested scroll inside a page that also
 *    scrolls is the classic reading trap: the wheel moves whichever
 *    one the pointer is over, and on a phone the inner box eats the
 *    swipe.
 *  - No difficulty badge. Telling a learner the question is
 *    «difícil» before they read it primes them to fail, and it is
 *    information for us, not for them.
 *  - «Pregunta 3 de 20» lives in the top bar, once.
 */

export function Enunciado({ item }: { item: IcfesItem }) {
  return (
    <Tarjeta como="article">
      <Texto estilo="rotulo" como="p" className="text-acento-texto">
        {AREA_LABELS[item.area]}
      </Texto>

      {item.contexto ? (
        <div className="mt-4">
          <Contexto>{item.contexto}</Contexto>
        </div>
      ) : null}

      {/* The figure sits between context and question, as in the
          printed exam: it is part of the stimulus, not decoration. */}
      {item.figura && item.id ? (
        <div className="mt-5">
          <QuestionFigure itemId={item.id} alt={item.figura.alt} />
        </div>
      ) : null}

      <Texto estilo="pregunta" como="h2" className="mt-5">
        {item.pregunta}
      </Texto>
    </Tarjeta>
  );
}
