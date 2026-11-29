// El precio: how much opening a paused app costs. Five questions; each wrong answer adds one, up to
// eight; no pass mark. Then the arm lifts and the fifteen minutes start. Rules from
// movil/src/features/bloqueo/model/costoDelError.ts (BASE 5, RECARGO_POR_FALLO 1, TECHO 8).
import { motion, useMotionValueEvent, useTransform } from "framer-motion";
import { useState } from "react";
import { Arm, type Light } from "./Arm";
import { Float } from "./Decor";
import { useBox, useNarrow, useScene, useSeg, useStep } from "./hooks";
import { Scene, Steps, Title, type Step } from "./kit";

const STEPS: Step[] = [
  {
    title: "Cinco preguntas y entras",
    tag: "El precio base",
    body: <p>Cuando abres una app en pausa, AICFES te pide cinco preguntas del Saber 11. Salen de los temas que más te cuestan a ti, no de una lista general.</p>,
  },
  {
    title: "Un fallo suma una",
    tag: "5 + 1",
    body: (
      <p>
        Responder al azar sale caro: cada respuesta equivocada agrega una pregunta. Así el peaje cobra por pensar, no por tocar la pantalla.
      </p>
    ),
  },
  {
    title: "Nunca más de ocho",
    tag: "Techo: 8 preguntas",
    body: <p>No hay nota mínima. Quien no sabe también entra, solo que un poco más tarde. El peaje no está para castigarte, sino para que estudies justo antes de distraerte.</p>,
  },
  {
    title: "Y la barra se levanta",
    tag: "15 minutos de uso",
    body: <p>Al terminar, la app se abre. Tienes quince minutos de uso, y cada respuesta ya quedó en tu perfil de temas débiles.</p>,
  },
];

const CUTS = [0.22, 0.46, 0.66];

function lightsFor(p: number): { lights: Light[]; owed: number } {
  // 0–0.22: five lights appear. 0.22–0.46: one right, one wrong, a sixth appears.
  // 0.46–0.66: the cap shows as ghosts up to eight. 0.66–1: the rest are answered.
  const owed = p >= 0.36 ? 6 : 5;
  const lights: Light[] = [];
  const answered = p < 0.28 ? 0 : p < 0.34 ? 1 : p < 0.7 ? 2 : Math.min(6, 2 + Math.floor((p - 0.7) / 0.05));
  for (let i = 0; i < 8; i++) {
    if (i < owed) lights.push(i < answered ? (i === 1 ? "wrong" : "ok") : i === answered && p > 0.25 ? "next" : "off");
    else lights.push(p >= 0.48 && p < 0.7 ? "ghost" : "none");
  }
  return { lights, owed };
}

export function Precio() {
  return (
    <Scene id="precio" length={4.2} tone="light" label="Cuánto cuesta abrir una app en pausa">
      <Stage />
    </Scene>
  );
}

function Stage() {
  const { progress: p, reduced } = useScene();
  const [ref, { w }] = useBox<HTMLDivElement>();
  const narrow = useNarrow(w);
  const step = useStep(p, CUTS);
  const [state, setState] = useState(() => lightsFor(reduced ? 1 : p.get()));
  useMotionValueEvent(p, "change", (v) => {
    const s = lightsFor(v);
    setState((old) => (old.lights.join() === s.lights.join() ? old : s));
  });
  const grow = useSeg(p, 0.02, 0.14);
  const lift = useTransform(p, [0.9, 0.98], [0, 78], { clamp: true });
  const reveal = useSeg(p, 0.92, 1);
  const plusOne = useSeg(p, 0.34, 0.4);
  const width = narrow ? Math.min(w - 120, 270) : Math.min(470, w * 0.31);
  const plusY = useTransform(plusOne, [0, 1], [10, 0]);
  const revealScale = useTransform(reveal, [0, 1], [0.9, 1]);
  // The road's lane marks run past while the questions are being answered, and stop at the barrier.
  const lanes = useTransform(p, [0, 0.9], ["0px", "-640px"], { clamp: true });
  // The ticket is paid: it lifts away as the barrier rises, so the arm never crosses it.
  const ticketOut = useTransform(p, [0.87, 0.92], [1, 0], { clamp: true });
  const ticketY = useTransform(p, [0.87, 0.92], [0, -24], { clamp: true });
  return (
    <div className="rs-stage" ref={ref}>
      <div className="rs-copy">
        <p className="eyebrow">El peaje</p>
        <Title text="¿Cuánto cuesta *abrir Instagram?*" />
        <p className="rs-lede">Cinco preguntas. Pero el precio cambia según cómo respondas.</p>
        <Steps steps={STEPS} step={reduced ? 3 : step} />
      </div>
      <div className="precio-art stage stage-precio">
        <motion.div className="ticket" style={{ opacity: ticketOut, y: ticketY }}>
          <span className="ticket-top">
            <b>AICFES</b> · tiquete de peaje
          </span>
          <span className="owed-label">Preguntas para entrar</span>
          <span className="owed-n num">
            {state.owed}
            <motion.em style={{ opacity: plusOne, y: plusY }}>+1</motion.em>
          </span>
          <span className="ticket-foot">Instagram · en pausa</span>
        </motion.div>
        <div className="road">
          <div className="road-surface">
            <motion.div className="road-lanes" style={{ x: lanes }} />
          </div>
          <div className="arm-wrap">
            <motion.div className="unlocked" style={{ opacity: reveal, scale: revealScale }}>
              <b className="num">15:00</b>
              <span>de uso</span>
            </motion.div>
            <Arm lights={state.lights} rotate={lift} grow={grow} width={width} />
          </div>
        </div>
        <Float p={p} at={0.3} until={0.88} depth={70} tilt={-4} className="chip-amber" style={{ right: "4%", top: "30%" }}>
          <b>+1</b> por cada fallo
        </Float>
        <Float p={p} at={0.47} until={0.88} depth={50} tilt={3} className="chip-ghost" style={{ right: "3%", top: "10%" }}>
          Techo: <b>8</b> preguntas
        </Float>
        <Float p={p} at={0.55} depth={40} tilt={-2} className="chip-white" style={{ right: "6%", bottom: "16%" }}>
          Sin nota mínima
        </Float>
        <Float p={p} at={0.9} depth={20} tilt={2} className="chip-green" style={{ left: "6%", bottom: "12%" }}>
          ✓ Instagram abierto
        </Float>
        <ul className="legend" aria-hidden="true">
          <li>
            <i className="arm-light ok" /> acertada
          </li>
          <li>
            <i className="arm-light wrong" /> fallada
          </li>
          <li>
            <i className="arm-light ghost" /> el techo
          </li>
        </ul>
      </div>
    </div>
  );
}
