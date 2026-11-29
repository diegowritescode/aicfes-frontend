/**
 * A setting that is on or off, and takes effect immediately.
 *
 * React Native has `Switch`; the web has a checkbox, which reads as
 * «I will apply this later» — so this is a button with
 * `role="switch"`, which is what a screen reader announces as
 * «activado»/«desactivado» and what assistive tech expects for a
 * control that acts on the spot.
 *
 * Built from tokens rather than from a shadcn primitive: those read
 * `--primary` and `--input`, which are aliases onto this system's
 * tokens, so they would work — but they also carry their own
 * sizing and focus treatment, and a switch that focuses differently
 * from every other control in the app is how a design system comes
 * apart.
 *
 * 44px of target around a 28px track, which is the minimum this
 * design system enforces for anything clickable.
 */
export function Interruptor({
  valor,
  alCambiar,
  etiqueta,
  deshabilitado = false,
}: {
  valor: boolean;
  alCambiar: (valor: boolean) => void;
  /** What this switch turns on, as a sentence. Never «activar». */
  etiqueta: string;
  deshabilitado?: boolean;
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={valor}
      aria-label={etiqueta}
      disabled={deshabilitado}
      onClick={() => alCambiar(!valor)}
      className={`flex h-control w-control shrink-0 items-center justify-center rounded-chico focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-foco focus-visible:ring-offset-2 focus-visible:ring-offset-capa ${
        deshabilitado ? 'opacity-50' : ''
      }`}
    >
      {/* The track. `aria-hidden` because the button above carries
          the whole meaning: a screen reader that also described
          these two spans would announce the switch twice.

          `shrink-0`, because a flex parent shrank it from 48px to
          44 — measured in the browser, which is also how the knob
          was found sticking 4px out of its own track. */}
      <span
        aria-hidden="true"
        className={`flex h-[28px] w-[48px] shrink-0 items-center rounded-full p-[3px] transition-[background-color,justify-content] ${
          valor ? 'justify-end bg-acento' : 'justify-start bg-borde-control'
        }`}
      >
        {/* Positioned by `justify-end`, not by a fixed translate. A
            hard-coded `translate-x-[20px]` has to agree with the
            track's width, its padding and the knob's size all at
            once, and it stopped agreeing the moment the track was
            squeezed. Letting flex place it cannot drift. */}
        <span className="h-[22px] w-[22px] shrink-0 rounded-full bg-capa" />
      </span>
    </button>
  );
}
