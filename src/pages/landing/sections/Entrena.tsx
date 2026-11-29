// Entrena, Estado and Cierre: the rest of the app, the honest state, and the call to download.
// 254 questions in two sessions of 4 h 30 is 64 s each (presion.ts). The areas' counts are the
// real exam's. 494.458 and 1,3 come from aicfes-backend/docs/INVESTIGACION-MERCADO.md.
import { motion, useMotionValueEvent, useReducedMotion, useScroll, useTransform } from "framer-motion";
import { useRef, useState } from "react";
import { Link } from "react-router-dom";
import { colorDeArea } from "../../../shared/ui/tokens";
import { APK_URL } from "../copy";
import { Arm } from "./Arm";
import { DONE } from "./hooks";
import { ProvideScene, Title } from "./kit";

const AREAS = [
  /* One token per area, from tokens.ts, not five hexes written out. The design
     system already names these five, and the landing had four of them copied by
     hand plus an invented blue for Matemáticas (#3d6fd6, where MAT is #4f6ef0).
     The counts add to the real 254 of the sitting. */
  { name: "Lectura crítica", n: 41, color: colorDeArea.LC },
  { name: "Matemáticas", n: 50, color: colorDeArea.MAT },
  { name: "Sociales y ciudadanas", n: 50, color: colorDeArea.SOC },
  { name: "Ciencias naturales", n: 58, color: colorDeArea.CN },
  { name: "Inglés", n: 55, color: colorDeArea.ING },
];
const TOTAL = AREAS.reduce((s, a) => s + a.n, 0);

const FEATURES = [
  { t: "Simulacros completos", d: "Las cinco áreas con el peso del examen real, en el tiempo que tengas." },
  { t: "Duelos con amigos", d: "La misma ronda para los dos, con el reloj del examen real." },
  { t: "Contrarreloj", d: "Practica con el cronómetro encima, porque en el examen el tiempo también cuenta." },
  { t: "Repaso de errores", d: "Vuelves a lo que fallaste hasta que deja de costarte." },
  { t: "Informe semanal", d: "Qué estudiaste, qué mejoró y qué sigue, en un resumen corto." },
];

function useProgress(offset: ["start end" | "start 0.8" | "start 0.6", "end 0.7" | "end end" | "center center"]) {
  const ref = useRef<HTMLElement>(null);
  const reduced = !!useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset });
  const p = useTransform(scrollYProgress, (v) => v);
  return { ref, p: reduced ? DONE : p, reduced };
}

export function Entrena() {
  const { ref, p, reduced } = useProgress(["start 0.8", "end 0.7"]);
  const { scrollYProgress: enter } = useScroll({ target: ref, offset: ["start end", "start 0.35"] });
  const [filled, setFilled] = useState(reduced ? TOTAL : 0);
  useMotionValueEvent(p, "change", (v) => {
    const n = Math.round(Math.min(1, v / 0.75) * TOTAL);
    setFilled((o) => (o === n ? o : n));
  });
  let k = 0;
  return (
    <ProvideScene progress={p} enter={enter} reduced={reduced}>
      <section className="rs-band entrena" id="entrena" ref={ref} data-tone="light">
        <div className="wrap">
          <div className="band-head">
            <p className="eyebrow">Y además</p>
            <Title text="Entrenas para *el examen de verdad.*" />
            <p className="rs-lede show">El peaje te hace estudiar a diario. La app también tiene con qué prepararte para el día del examen.</p>
          </div>
          <div className="exam">
            <div className="exam-grid" aria-label={`El examen tiene ${TOTAL} preguntas`}>
              {AREAS.map((a) => (
                <div key={a.name} className="exam-area">
                  <div className="exam-cells">
                    {Array.from({ length: a.n }, () => {
                      const on = k++ < filled;
                      return <i key={k} style={on ? { background: a.color } : undefined} />;
                    })}
                  </div>
                  <span className="exam-name">
                    {a.name} <b className="num">{a.n}</b>
                  </span>
                </div>
              ))}
            </div>
            <div className="exam-stats">
              <div>
                <b className="num">{filled}</b>
                <span>de {TOTAL} preguntas</span>
              </div>
              <div>
                <b className="num">2 × 4 h 30</b>
                <span>dos jornadas</span>
              </div>
              <div>
                <b className="num">64 s</b>
                <span>por pregunta, en promedio</span>
              </div>
            </div>
          </div>
          <ul className="features">
            {FEATURES.map((f, i) => (
              <motion.li
                key={f.t}
                initial={reduced ? false : { opacity: 0, y: 18 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.6 }}
                transition={{ duration: 0.5, delay: i * 0.06, ease: [0.22, 1, 0.36, 1] }}
              >
                <b>{f.t}</b>
                <span>{f.d}</span>
              </motion.li>
            ))}
          </ul>
        </div>
      </section>
    </ProvideScene>
  );
}

const STATE = [
  { ok: true, t: "El peaje funciona en Android, probado en un teléfono real." },
  { ok: true, t: "Entrenar, simulacros, duelos, repaso e informe semanal: en la web y en la app." },
  { ok: true, t: "Cada pregunta se genera y se verifica antes de llegarte." },
  { ok: false, t: "Todavía no está en Google Play: se instala descargando el archivo." },
  { ok: false, t: "En iPhone no se puede poner otra app en pausa sin permiso de Apple. Todavía no está." },
];

export function Estado() {
  const ref = useRef<HTMLElement>(null);
  const reduced = !!useReducedMotion();
  const { scrollYProgress: enter } = useScroll({ target: ref, offset: ["start end", "start 0.35"] });
  return (
    <ProvideScene progress={DONE} enter={enter} reduced={reduced}>
      <section className="rs-band estado" id="estado" ref={ref} data-tone="light">
        <div className="wrap estado-grid">
          <div>
            <p className="eyebrow">Dónde va esto</p>
            <Title text="Lo que funciona hoy, *sin adornos.*" />
            <p className="rs-lede show">Todavía no hay usuarios reales. Esto es lo que ya funciona y lo que falta.</p>
            <div className="market">
              <div>
                <b className="num">494.458</b>
                <span>personas presentaron el Saber 11 en 2024.</span>
              </div>
              <div>
                <b className="num">1,3 ★</b>
                <span>tiene la app oficial del examen, con más de 100 mil descargas.</span>
              </div>
            </div>
          </div>
          <ul className="state">
            {STATE.map((s, i) => (
              <motion.li
                key={s.t}
                className={s.ok ? "ok" : "no"}
                initial={reduced ? false : { opacity: 0, x: 20 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true, amount: 0.8 }}
                transition={{ duration: 0.45, delay: i * 0.07 }}
              >
                <i aria-hidden="true">{s.ok ? "✓" : "…"}</i>
                {s.t}
              </motion.li>
            ))}
          </ul>
        </div>
      </section>
    </ProvideScene>
  );
}

export function Cierre() {
  const { ref, p, reduced } = useProgress(["start end", "center center"]);
  const { scrollYProgress: enter } = useScroll({ target: ref, offset: ["start end", "start 0.35"] });
  const lift = useTransform(p, [0.55, 0.95], [0, 78], { clamp: true });
  return (
    <ProvideScene progress={p} enter={enter} reduced={reduced}>
      <section className="rs-band cierre" id="descargar" ref={ref} data-tone="dark">
        <div className="wrap cierre-grid">
          <div className="cierre-copy">
            <p className="eyebrow">Empezar</p>
            <Title text="Ponle peaje *a Instagram.*" />
            <p className="cierre-text">
              Descarga la app, escoge qué apps poner en pausa y deja que cada tarde te cobre cinco preguntas. Lo demás, entrenar, simulacros
              y duelos, también funciona en el navegador.
            </p>
            <div className="actions">
              <a className="btn primary" href={APK_URL} target="_blank" rel="noopener">
                Descargar para Android
              </a>
              <Link className="btn ghost" to="/registro">
                Probar en el navegador
              </Link>
            </div>
            <p className="cierre-fine">El archivo pesa 102 MB. Todavía no está en Google Play.</p>
          </div>
          <div className="cierre-art" aria-hidden="true">
            <Arm lights={["ok", "ok", "ok", "ok", "ok"]} rotate={lift} width={360} className="big" />
          </div>
        </div>
      </section>
    </ProvideScene>
  );
}
