// The frame /login and /registro share, in the landing's style. The form sits on the light side; the
// toll barrier from the landing stands on the dark side, with one light per field. A field that is
// ready turns its light green, and when the server lets the visitor in the barrier lifts, and only
// then does the page move on. It is the app's own mechanic (pay the toll, the way opens) at the one
// moment everybody goes through, without a single question.
//
// On a phone there is no room for a side panel, so the heading moves into a dark band at the top
// with the barrier under it. The band has to carry the heading for the barrier to have room to lift:
// with only the brand in it, the raised bar left the band through its top and was cut off. Raised,
// it now stands in the empty space to the right of the title. The heading and the barrier are
// rendered twice and CSS shows one of each, so each layout is sized on its own.
import { animate, useAnimate, useMotionValue, useReducedMotion } from "framer-motion";
import { useEffect, type CSSProperties, type ReactNode } from "react";
import { Link } from "react-router-dom";
import { Mark } from "../landing/Landing";
import { Arm, type Light } from "../landing/sections/Arm";
import { cuantasVerdes } from "./luces";
import "../landing/landing.css";
import "../landing/sections/sections.css";
import "./auth.css";

/** How long the barrier takes to lift before the page moves on. Short: it is a nod, not a show. */
export const PASO_MS = 560;
/** Lifted, as on the landing's closing scene: almost vertical. */
const ARRIBA = 78;

function Encabezado({ eyebrow, title, accent }: { eyebrow: string; title: string; accent: string }) {
  return (
    <div className="auth-head">
      <p className="eyebrow">{eyebrow}</p>
      <h1 className="auth-title" aria-label={`${title} ${accent}`}>
        <span className="line" style={{ "--i": 0 } as CSSProperties} aria-hidden="true">
          <span>{title}</span>
        </span>
        <span className="line" style={{ "--i": 1 } as CSSProperties} aria-hidden="true">
          <span className="accent hl">{accent}</span>
        </span>
      </h1>
    </div>
  );
}

export function Puerta({
  eyebrow,
  title,
  accent,
  subtitle,
  gateTitle,
  gateAccent,
  gateText,
  lights,
  open,
  shakes,
  children,
  footer,
}: {
  eyebrow: string;
  title: string;
  /** The heading's second line, in the serif accent, as in every heading on the landing. */
  accent: string;
  subtitle: ReactNode;
  gateTitle: string;
  gateAccent: string;
  gateText: string;
  lights: Light[];
  /** The server said yes: lift the barrier. */
  open: boolean;
  /** Goes up by one on every refusal, and the barrier shakes once. */
  shakes: number;
  children: ReactNode;
  footer: ReactNode;
}) {
  const reduced = !!useReducedMotion();
  // It starts raised and comes down when the page opens: the barrier closes, and waits.
  const lift = useMotionValue(reduced ? 0 : 58);
  const [band, shakeBand] = useAnimate<HTMLDivElement>();
  const [gate, shakeGate] = useAnimate<HTMLDivElement>();

  useEffect(() => {
    const to = open ? ARRIBA : 0;
    if (reduced) {
      lift.set(to);
      return;
    }
    const run = open
      ? animate(lift, to, { duration: PASO_MS / 1000, ease: [0.3, 0, 0.2, 1] })
      : animate(lift, to, { duration: 0.9, delay: 0.3, ease: [0.22, 1, 0.36, 1] });
    return () => run.stop();
  }, [open, reduced, lift]);

  useEffect(() => {
    if (!shakes || reduced) return;
    const x = [0, -9, 8, -5, 3, 0];
    if (band.current) shakeBand(band.current, { x }, { duration: 0.42 });
    if (gate.current) shakeGate(gate.current, { x }, { duration: 0.42 });
  }, [shakes, reduced, band, gate, shakeBand, shakeGate]);

  const green = cuantasVerdes(lights);
  const status = open ? "Adelante" : `${green} de ${lights.length} en verde`;

  return (
    <div className="landing auth">
      <header className="auth-band" data-tone="dark">
        <Link to="/" className="brand" aria-label="AICFES, inicio">
          <Mark />
          <span className="brand-word">AICFES</span>
        </Link>
        <Encabezado eyebrow={eyebrow} title={title} accent={accent} />
        {/* The phone has no room for the panel that explains the lights, so this line does the
            explaining: it counts up as the visitor types, which says the lights answer to them. */}
        <p className="auth-band-status num" aria-hidden="true">
          {status}
        </p>
        <div ref={band} className="auth-band-arm" aria-hidden="true">
          <Arm lights={lights} rotate={lift} className="arm-band" />
        </div>
      </header>

      <div className="auth-side">
        <Link to="/" className="brand auth-brand" aria-label="AICFES, inicio">
          <Mark />
          <span className="brand-word">AICFES</span>
        </Link>

        <main className="auth-main">
          <Encabezado eyebrow={eyebrow} title={title} accent={accent} />
          <p className="auth-sub">{subtitle}</p>
          {children}
        </main>

        <div className="auth-foot">{footer}</div>
      </div>

      <aside className="auth-gate" data-tone="dark">
        <div ref={gate} className="auth-gate-arm" aria-hidden="true">
          <Arm lights={lights} rotate={lift} className="arm-gate" />
        </div>
        <p className="auth-gate-status num" aria-hidden="true">
          {status}
        </p>
        <h2 className="auth-gate-title">
          {gateTitle} <span className="accent">{gateAccent}</span>
        </h2>
        <p className="auth-gate-text">{gateText}</p>
      </aside>
    </div>
  );
}
