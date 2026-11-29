/**
 * What a screen shows while it does not know yet.
 *
 * Three states, and they are not the same thing: loading, empty, and
 * failed. The app shipped nine screens that painted a zero where the
 * honest answer was «we do not know yet», because `isLoading` is
 * `false` after an error exactly as it is after an empty result.
 *
 * So a skeleton is for loading only. `Vacio` is for a list that came
 * back with nothing, and a failure gets its own message with a way
 * to retry — never a zero, never an empty list.
 *
 * `aria-busy` with no inner text: a screen reader announces «cargando»
 * from the live region the page owns, and reading out six grey boxes
 * helps nobody.
 */

export function Esqueleto({ className = '' }: { className?: string }) {
  return <div aria-hidden="true" className={`animate-pulse rounded-medio bg-capa-alta ${className}`} />;
}

export function EsqueletoLista({ filas = 3 }: { filas?: number }) {
  return (
    <div aria-busy="true" className="space-y-2.5">
      {Array.from({ length: filas }, (_, i) => (
        <Esqueleto key={i} className="h-[72px]" />
      ))}
    </div>
  );
}
