/**
 * The design system, in one import.
 *
 * Atomic design inside `shared/ui`, mirroring the app's structure and
 * names so a design decision is thought once and applied twice. An
 * atom knows nothing about ICFES; a molecule may — `Opcion` knows the
 * letters A-D; an organism composes and may hold presentation state,
 * never domain state.
 *
 * There are no «templates» or «pages» folders. On the web the pages
 * are `src/pages/*.tsx` and the template is the layout; inventing
 * another folder for the same thing creates two places to look for
 * one thing.
 */

export { Avatar } from './atomos/Avatar';
export { Boton } from './atomos/Boton';
export { Chip } from './atomos/Chip';
export { Interruptor } from './atomos/Interruptor';
export { Insignia, type EstadoInsignia } from './atomos/Insignia';
export { Texto } from './atomos/Texto';
export { colorDe, inicialesDe, ranuraDe } from './atomos/color-de-avatar';
export {
  FIGURAS,
  NOMBRE_DE_FIGURA,
  ORDEN_DE_FIGURAS,
  esFigura,
  type Figura,
} from './atomos/figuras-de-avatar';

export { Aviso } from './moleculas/Aviso';
export { Cifra } from './moleculas/Cifra';
export { Contexto } from './moleculas/Contexto';
export { Encabezado } from './moleculas/Encabezado';
export { Esqueleto, EsqueletoLista } from './moleculas/Esqueleto';
export { Explicacion } from './moleculas/Explicacion';
export { FilaEnlace } from './moleculas/FilaEnlace';
export { Opcion, type EstadoOpcion } from './moleculas/Opcion';
export { Progreso } from './moleculas/Progreso';
export { Tarjeta } from './moleculas/Tarjeta';
export { Vacio } from './moleculas/Vacio';

export { BarraRespuesta } from './organismos/BarraRespuesta';
export { Marco, ProveedorDePieDelRiel, type FormaDePagina } from './organismos/Marco';
export { PieDelRiel } from './organismos/PieDelRiel';
export { BarraInferior, RielLateral } from './organismos/Navegacion';
export { DESTINOS, hayNavegacion, type Destino } from './organismos/destinos';

export * from './tokens';
