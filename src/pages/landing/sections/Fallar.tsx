// Fallar: what a wrong answer does. Amber, not red; the explanation holds the button for four
// seconds (SEGUNDOS_DE_LECTURA); and the answer feeds the weak-topic profile the next questions come
// from. The question and the profile shown are examples.
import { motion, useMotionValueEvent, useTransform, type MotionValue } from "framer-motion";
import { useState, type CSSProperties } from "react";
import { useBox, useNarrow, useScene, useSeg, useStep } from "./hooks";
import { Count, Scene, Steps, Title, type Step } from "./kit";
import { Float } from "./Decor";

const STEPS: Step[] = [
  {
    title: "Fallar no es un castigo",
    tag: "Ámbar, no rojo",
    body: <p>Una respuesta equivocada no se marca en rojo. Es el dato que más sirve: dice exactamente qué te falta estudiar.</p>,
  },
  {
    title: "Cuatro segundos para entender",
    tag: "La explicación primero",
    body: (
      <p>
        Después de un fallo, el botón de seguir espera cuatro segundos mientras lees por qué. Ahí es donde se aprende. Si aciertas, sigues
        de una.
      </p>
    ),
  },
  {
    title: "Y el peaje aprende de ti",
    tag: "Tus temas débiles",
    body: <p>Cada respuesta actualiza tu perfil. Las próximas preguntas salen de lo que más te está costando, así que cada peaje vale la pena.</p>,
  },
];

const CUTS = [0.34, 0.68];

const OPTIONS = ["Introducen una explicación", "Separan dos ideas opuestas", "Abren una enumeración", "Marcan una cita"];

const AREAS = [
  { name: "Lectura crítica", from: 64, to: 52 },
  { name: "Matemáticas", from: 48, to: 48 },
  { name: "Ciencias naturales", from: 71, to: 71 },
  { name: "Sociales y ciudadanas", from: 58, to: 58 },
  { name: "Inglés", from: 80, to: 80 },
];

export function Fallar() {
  return (
    <Scene id="fallar" length={3.6} tone="light" label="Qué pasa cuando fallas una pregunta">
      <Stage />
    </Scene>
  );
}

function Stage() {
  const { progress: p, reduced } = useScene();
  const [ref, { w }] = useBox<HTMLDivElement>();
  const narrow = useNarrow(w);
  const step = useStep(p, CUTS);
  const picked = useSeg(p, 0.12, 0.18);
  const why = useSeg(p, 0.24, 0.32);
  const hold = useSeg(p, 0.36, 0.62);
  const seconds = useTransform(hold, (v) => Math.ceil(4 * (1 - v)));
  const profile = useSeg(p, 0.7, 0.86);
  const cardFade = useTransform(profile, [0, 0.4], [1, 0]);
  const profileIn = useTransform(profile, [0, 0.3], [0.35, 1]);
  const holdOff = useTransform(hold, [0.95, 1], [1, 0]);
  const holdOn = useTransform(hold, [0.95, 1], [0, 1]);
  const note = useSeg(p, 0.84, 0.92);
  return (
    <div className="rs-stage" ref={ref}>
      <div className="rs-copy">
        <p className="eyebrow">Responder</p>
        <Title text="Equivocarte *también cuenta.*" />
        <p className="rs-lede">Lo que pasa cuando fallas es la parte que más enseña.</p>
        <Steps steps={STEPS} step={reduced ? 2 : step} />
      </div>
      <div className="fallar-art stage stage-fallar">
        <motion.div className="qcard" style={narrow ? { opacity: cardFade } : undefined}>
          <div className="q-top">
            <span className="q-area">Lectura crítica</span>
            <span className="q-n">Pregunta de ejemplo</span>
          </div>
          <p className="q-text">En «No me faltó material: me faltó un freno», ¿qué hacen los dos puntos?</p>
          <ol className="q-options">
            {OPTIONS.map((o, i) => (
              <Option key={o} i={i} text={o} picked={picked} />
            ))}
          </ol>
          <motion.div className="q-why" style={{ opacity: why, "--o": why } as unknown as CSSProperties}>
            <b>Por qué no</b>
            <span>Lo que sigue a los dos puntos explica lo anterior: dice qué faltaba en vez del material.</span>
          </motion.div>
          <motion.div className="q-next" style={{ opacity: why }}>
            <Ring v={hold} />
            <span className="q-next-label">
              <motion.span style={{ opacity: holdOff }}>
                Lee la explicación · <Count value={seconds} format={(n) => `${n} s`} />
              </motion.span>
              <motion.span className="q-go" style={{ opacity: holdOn }}>
                Siguiente
              </motion.span>
            </span>
          </motion.div>
        </motion.div>
        <motion.div className="profile" style={{ opacity: narrow ? profile : profileIn }}>
          <span className="profile-t">Tu perfil · ejemplo</span>
          {AREAS.map((a, i) => (
            <Bar key={a.name} a={a} t={profile} weakest={i === 1} hit={i === 0} />
          ))}
          <motion.p className="profile-note" style={{ opacity: note }}>
            El próximo peaje trae más de <b>Matemáticas</b> y <b>Lectura crítica</b>.
          </motion.p>
        </motion.div>
        <Float p={p} at={0.16} depth={60} tilt={-5} className="chip-amber" style={{ left: "-2%", top: "6%" }}>
          Ámbar, <b>no rojo</b>
        </Float>
        <Float p={p} at={0.38} depth={50} tilt={4} className="chip-white" style={{ left: "38%", bottom: "4%" }}>
          ⏱ <b>4 s</b> para leer
        </Float>
        <Float p={p} at={0.72} depth={40} tilt={-3} className="chip-acento" style={{ right: "2%", top: "4%" }}>
          Tu perfil se actualiza
        </Float>
      </div>
    </div>
  );
}

function Option({ i, text, picked }: { i: number; text: string; picked: MotionValue<number> }) {
  // Option B is the one picked (wrong); A is the right one, shown once the answer is in.
  const [on, setOn] = useState(() => picked.get() > 0.5);
  useMotionValueEvent(picked, "change", (v) => setOn((o) => (o === v > 0.5 ? o : v > 0.5)));
  const state = on ? (i === 1 ? " wrong" : i === 0 ? " right" : "") : "";
  return (
    <li className={`q-opt${state}`}>
      <span className="q-letter">{String.fromCharCode(65 + i)}</span>
      {text}
    </li>
  );
}

function Ring({ v }: { v: MotionValue<number> }) {
  return (
    <svg className="q-ring" viewBox="0 0 36 36" aria-hidden="true">
      <circle cx="18" cy="18" r="15" className="q-ring-track" />
      <motion.circle cx="18" cy="18" r="15" className="q-ring-fill" style={{ pathLength: v }} transform="rotate(-90 18 18)" />
    </svg>
  );
}

function Bar({ a, t, weakest, hit }: { a: (typeof AREAS)[number]; t: MotionValue<number>; weakest: boolean; hit: boolean }) {
  const width = useTransform(t, (v) => `${a.from + (a.to - a.from) * v}%`);
  const value = useTransform(t, (v) => a.from + (a.to - a.from) * v);
  return (
    <div className={`pbar${weakest ? " weakest" : ""}${hit ? " hit" : ""}`}>
      <span className="pbar-name">{a.name}</span>
      <span className="pbar-track">
        <motion.span className="pbar-fill" style={{ width }} />
      </span>
      <Count value={value} format={(n) => `${Math.round(n)} %`} className="pbar-v num" />
    </div>
  );
}
