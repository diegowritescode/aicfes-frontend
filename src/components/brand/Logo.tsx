/**
 * The AICFES mark: an A whose crossbar is a toll barrier, lifted.
 *
 * It replaced a shield with a bar chart. The shield said «we protect
 * you from the exam», which is not what the product does, and a
 * rising chart is what every edtech logo draws. This one draws the
 * mechanism: the barrier is up and the light is green because the
 * toll was paid — five questions answered — and the way is clear.
 *
 * Drawn with hexes from `tokens.ts`, not CSS classes. The landing
 * styles its copy of these strokes through `.landing .mark-*`, and
 * that selector does not reach the app, so a class-driven mark would
 * come out black on `/login`. An SVG `stroke` takes a value and has
 * no `className`, which is the same reason the shield used hexes and
 * why this file stays on the token guard's permitted list — the test
 * «el logo lleva el acento» checks each hex still equals its token.
 */
export function LogoMark({ className = 'h-9 w-9' }: { className?: string }) {
  return (
    <svg viewBox="0 0 64 64" className={className} role="img" aria-label="AICFES">
      {/* The two legs of the A. */}
      <path
        d="M14.5 52.5L32 12.5L49.5 52.5"
        fill="none"
        stroke="#6a57e0"
        strokeWidth="8.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      {/* The crossbar, lifted: a barrier that has been raised, which
          is why it is tilted and overshoots the right leg. Level, it
          would read as the A's own crossbar and the mark would say
          nothing. */}
      <path
        d="M21 37.6L55.2 27.6"
        fill="none"
        stroke="#1a1a24"
        strokeWidth="6.2"
        strokeLinecap="round"
      />
      {/* The light at the end of the barrier, green: paid, go. */}
      <circle cx="57.4" cy="26.9" r="4.4" fill="#34d399" />
    </svg>
  );
}

export function Logo({
  className = '',
  variant = 'dark',
}: {
  className?: string;
  variant?: 'dark' | 'light';
}) {
  return (
    <span className={`inline-flex items-center gap-2.5 ${className}`}>
      <LogoMark />
      <span className="flex flex-col leading-none">
        <span
          className={`text-[19px] font-extrabold tracking-tight ${
            variant === 'light' ? 'text-white' : 'text-acento-texto'
          }`}
        >
          AICFES
        </span>
        <span
          className={`text-[10px] font-medium tracking-[0.14em] uppercase ${
            variant === 'light' ? 'text-white/60' : 'text-muted-foreground'
          }`}
        >
          Entrena tu Saber 11
        </span>
      </span>
    </span>
  );
}

export default Logo;
