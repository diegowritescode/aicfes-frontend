import type { ElementType, ReactNode } from 'react';

/**
 * Text, with the hierarchy as a prop.
 *
 * The same scale the app uses, from the validated design: hierarchy
 * comes from size and weight, never from colour. Having the scale
 * here instead of in class strings is what keeps a screen from
 * inventing a fifteenth size — this project had pages writing
 * `text-[14.5px]` and `text-[1.75rem]` in the same header.
 *
 * `marca` is Nunito, for numbers and headings. Everything a learner
 * reads at length is Inter.
 *
 * Two things differ from the app's version, both because this is the
 * web:
 *
 * `como` picks the element. A heading has to be an `h1` for a screen
 * reader to build an outline, and the app could ignore that because
 * React Native has no document structure to get wrong.
 *
 * The sizes grow a step at `md`. A phone browser gets the app's
 * pixel values; a 27-inch monitor reading 17px body text at arm's
 * length does not. The ratios hold, so the hierarchy is the same.
 */

type Estilo =
  | 'titulo-grande'
  | 'titulo'
  | 'cifra'
  | 'unidad'
  | 'pregunta'
  | 'cuerpo'
  | 'opcion'
  | 'apoyo'
  | 'rotulo';

/* Sizes and line heights are the app's at phone width, each with one
   step up from `md`. Weight is a class here, not a named face:
   the web resolves `font-marca` plus `font-extrabold` correctly,
   which React Native does not. */
const ESTILOS: Record<Estilo, string> = {
  'titulo-grande':
    'font-marca font-extrabold tracking-[-0.02em] text-[28px] leading-[34px] md:text-[34px] md:leading-[41px] text-texto',
  titulo:
    'font-marca font-extrabold tracking-[-0.018em] text-[21px] leading-[27px] md:text-[24px] md:leading-[31px] text-texto',
  cifra:
    'font-marca font-extrabold tracking-[-0.03em] text-[38px] leading-[42px] md:text-[44px] md:leading-[48px] text-texto',
  unidad: 'font-semibold text-[13px] text-texto-apagado',
  pregunta:
    'font-semibold text-[17px] leading-[25px] md:text-[19px] md:leading-[28px] text-texto',
  cuerpo: 'text-[14px] leading-[21px] md:text-[15px] md:leading-[23px] text-texto',
  opcion: 'font-medium text-[15px] leading-[22px] md:text-[16px] md:leading-[24px] text-texto',
  apoyo: 'text-[13px] leading-[19px] md:text-[14px] md:leading-[21px] text-texto-apagado',
  rotulo: 'font-bold text-[11px] leading-[16px] uppercase tracking-[0.07em] text-texto-apagado',
};

/** The element each style gets when the caller does not say. */
const ELEMENTO: Record<Estilo, ElementType> = {
  'titulo-grande': 'h1',
  titulo: 'h2',
  cifra: 'p',
  unidad: 'span',
  pregunta: 'p',
  cuerpo: 'p',
  opcion: 'span',
  apoyo: 'p',
  rotulo: 'p',
};

export function Texto({
  children,
  estilo = 'cuerpo',
  como,
  className = '',
  ...resto
}: {
  children: ReactNode;
  estilo?: Estilo;
  /** Overrides the element. A second `h1` on a page is a defect. */
  como?: ElementType;
  className?: string;
} & Omit<React.HTMLAttributes<HTMLElement>, 'children' | 'className'>) {
  const Elemento = como ?? ELEMENTO[estilo];
  return (
    <Elemento className={`${ESTILOS[estilo]} ${className}`} {...resto}>
      {children}
    </Elemento>
  );
}
