// Minutos: the fifteen minutes are of use, not of clock (MINUTOS_DESBLOQUEO in peaje.ts, verified
// in expo-screen-time's source: the budget is only spent while a blocked app is in the foreground).
// An example afternoon: three minutes at 4:50, a pause, twelve more at 6:10, then the toll again.
import { motion, useMotionValueEvent, useTransform } from "framer-motion";
import { useState } from "react";
import { useBox, useNarrow, useScene, useSeg, useStep } from "./hooks";
import { Count, Scene, Steps, Title, type Step } from "./kit";
import { Float } from "./Decor";

const STEPS: Step[] = [
  {
    title: "El reloj solo corre si la usas",
    tag: "15 minutos de uso",
    body: <p>Abres Instagram a las 4:50 y lo usas tres minutos. El contador baja de 15 a 12, y nada más.</p>,
  },
  {
    title: "Sales, y se pausa",
    tag: "Cerrada = pausada",
    body: <p>Cierras la app y los doce minutos te esperan. Vuelves a las 6:10 y siguen ahí, completos.</p>,
  },
  {
    title: "Cuando se acaban, vuelve el peaje",
    tag: "0:00",
    body: <p>Al terminar los quince minutos, la app vuelve a quedar en pausa. Otra ronda de preguntas, y entras otra vez.</p>,
  },
];

const CUTS = [0.34, 0.64];

// The example afternoon, in minutes after 4:45 p. m.
const START = 0;
const END = 105;
const OPEN = [
  [5, 8],
  [85, 97],
];

function minuteAt(p: number) {
  // The playhead takes its time over the open stretches and hurries over the pause.
  const knots = [
    [0.04, 0],
    [0.12, 5],
    [0.3, 8],
    [0.46, 70],
    [0.54, 85],
    [0.84, 97],
    [0.96, 105],
  ];
  if (p <= knots[0][0]) return 0;
  for (let i = 1; i < knots.length; i++) {
    if (p <= knots[i][0]) {
      const [p0, m0] = knots[i - 1];
      const [p1, m1] = knots[i];
      return m0 + ((p - p0) / (p1 - p0)) * (m1 - m0);
    }
  }
  return END;
}

function usedBy(m: number) {
  return OPEN.reduce((sum, [a, b]) => sum + Math.max(0, Math.min(m, b) - a), 0);
}

const clock = (m: number) => {
  const total = 16 * 60 + 45 + Math.floor(m);
  const h = Math.floor(total / 60) - 12;
  return `${h}:${String(total % 60).padStart(2, "0")} p. m.`;
};

export function Minutos() {
  return (
    <Scene id="minutos" length={3.4} tone="light" label="Los quince minutos son de uso">
      <Stage />
    </Scene>
  );
}

function Stage() {
  const { progress: p, reduced } = useScene();
  const [ref, { w }] = useBox<HTMLDivElement>();
  const narrow = useNarrow(w);
  const step = useStep(p, CUTS);
  const minute = useTransform(p, (v) => (reduced ? END : minuteAt(v)));
  const left = useTransform(minute, (m) => Math.max(0, 15 * 60 - usedBy(m) * 60));
  const frac = useTransform(left, (s) => s / 900);
  const head = useTransform(minute, (m) => `${(m / END) * 100}%`);
  const [status, setStatus] = useState<"open" | "closed" | "done" | "idle">("idle");
  useMotionValueEvent(minute, "change", (m) => {
    const s = usedBy(m) >= 15 ? "done" : OPEN.some(([a, b]) => m >= a && m < b) ? "open" : m < OPEN[0][0] ? "idle" : "closed";
    setStatus((o) => (o === s ? o : s));
  });
  const show = useSeg(p, 0.0, 0.06);
  const R = narrow ? 92 : 132;
  return (
    <div className="rs-stage" ref={ref}>
      <div className="rs-copy">
        <p className="eyebrow">Y entras</p>
        <Title text="Quince minutos *de uso, no de reloj.*" />
        <p className="rs-lede">Una tarde de ejemplo, con el contador de AICFES.</p>
        <Steps steps={STEPS} step={reduced ? 2 : step} />
      </div>
      <motion.div className="minutos-art stage stage-minutos" style={{ opacity: show }}>
        <div className={`dial ${status}`}>
          <svg viewBox={`0 0 ${R * 2 + 24} ${R * 2 + 24}`} width={R * 2 + 24} height={R * 2 + 24} aria-hidden="true">
            <circle cx={R + 12} cy={R + 12} r={R} className="dial-track" />
            <motion.circle cx={R + 12} cy={R + 12} r={R} className="dial-fill" style={{ pathLength: frac }} transform={`rotate(-90 ${R + 12} ${R + 12})`} />
          </svg>
          <div className="dial-center">
            <Count value={left} format={(s) => `${Math.floor(s / 60)}:${String(Math.round(s % 60)).padStart(2, "0")}`} className="dial-n num" />
            <span className="dial-cap">de uso</span>
          </div>
        </div>
        <div className="status" data-status={status}>
          {status === "open" ? "Instagram abierto: el tiempo corre" : status === "closed" ? "Cerrado: el tiempo no corre" : status === "done" ? "Se acabó: vuelve el peaje" : "Instagram en pausa"}
        </div>
        <div className="day">
          <div className="day-track">
            {OPEN.map(([a, b]) => (
              <span key={a} className="day-open" style={{ left: `${((a - START) / END) * 100}%`, width: `${((b - a) / END) * 100}%` }} />
            ))}
            <motion.span className="day-head" style={{ left: head }} />
          </div>
          <div className="day-ticks">
            <span>4:45</span>
            <span>5:30</span>
            <span>6:30 p. m.</span>
          </div>
          <Count value={minute} format={clock} className="day-now num" />
          <span className="day-ex">ejemplo</span>
        </div>
        <Float p={p} at={0.12} depth={60} tilt={-4} className="chip-app" style={{ left: "4%", top: "10%" }}>
          <i className="app ig" /> Instagram · <b>abierto</b>
        </Float>
        <Float p={p} at={0.32} depth={50} tilt={3} className="chip-white" style={{ right: "4%", top: "18%" }}>
          Sales y <b>se pausa</b>
        </Float>
        <Float p={p} at={0.84} depth={30} tilt={-2} className="chip-acento" style={{ left: "6%", bottom: "26%" }}>
          Vuelve el peaje
        </Float>
      </motion.div>
    </div>
  );
}
