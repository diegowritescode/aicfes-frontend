// Everything below the 3D story. The scenes are transparent and this wrapper paints the
// background, so the one change of light (to the dark close) is a blend, not an edge.
import { motion, transform, useScroll, useTransform } from "framer-motion";
import { useLayoutEffect, useRef } from "react";
import { color } from "../../../shared/ui/tokens";
import { C } from "../scene/palette";
import { Cierre, Entrena, Estado } from "./Entrena";
import { Fallar } from "./Fallar";
import { Minutos } from "./Minutos";
import { Precio } from "./Precio";
import { Ribbon } from "./Decor";
import "./sections.css";

/* `light` is the system's page background; `dark` is the landing's own closing
   ground, which lives in the scene palette because the app is light only and
   the system names no dark surface. */
const TONES: Record<string, string> = { light: color.fondo, dark: C.oscuro };

export function Sections() {
  const ref = useRef<HTMLDivElement>(null);
  const stops = useRef<{ y: number[]; c: string[] }>({ y: [0, 1], c: [TONES.light, TONES.light] });
  const { scrollY } = useScroll();
  const background = useTransform(scrollY, (y) => transform(y, stops.current.y, stops.current.c));

  useLayoutEffect(() => {
    const root = ref.current;
    if (!root) return;
    const measure = () => {
      const vh = window.innerHeight;
      const y: number[] = [];
      const c: string[] = [];
      root.querySelectorAll<HTMLElement>("[data-tone]").forEach((el) => {
        const top = el.getBoundingClientRect().top + window.scrollY;
        const color = TONES[el.dataset.tone ?? "light"];
        const a = top - vh * 0.45;
        const b = Math.max(a + 1, top + el.offsetHeight - vh * 0.55);
        if (y.length && a <= y[y.length - 1]) y[y.length - 1] = a - 1;
        y.push(a, b);
        c.push(color, color);
      });
      if (y.length) stops.current = { y, c };
      background.set(transform(window.scrollY, stops.current.y, stops.current.c));
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(root);
    return () => ro.disconnect();
  }, [background]);

  return (
    <motion.div className="cycle" ref={ref} style={{ backgroundColor: background }}>
      <Precio />
      <Ribbon words={["Instagram en pausa", "Cinco preguntas y entras", "Un fallo suma una", "Nunca más de ocho"]} />
      <Fallar />
      <Minutos />
      <Ribbon words={["15 minutos de uso", "No de reloj", "Sales y se pausa", "Cuando se acaban, vuelve el peaje"]} tilt={2} reverse tone="luz" />
      <Entrena />
      <Estado />
      <Cierre />
    </motion.div>
  );
}
