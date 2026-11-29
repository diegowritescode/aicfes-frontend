// The things that give the scenes below the 3D story some life: chips that float in and drift at
// their own speed as the visitor scrolls, and tilted ribbons whose words run with the page.
import { motion, useReducedMotion, useScroll, useTransform, type MotionValue } from "framer-motion";
import { useRef, type CSSProperties, type ReactNode } from "react";

/** A small glassy card that appears at `at` and drifts by `depth` px across the scene. */
export function Float({
  p,
  at,
  until,
  depth = 60,
  tilt = 0,
  className,
  style,
  children,
}: {
  p: MotionValue<number>;
  at: number;
  until?: number;
  depth?: number;
  tilt?: number;
  className?: string;
  style?: CSSProperties;
  children: ReactNode;
}) {
  // Fades in at `at`, and out again before `until` when given.
  const opacity = useTransform(p, until ? [at, at + 0.05, until - 0.04, until] : [at, at + 0.05], until ? [0, 1, 1, 0] : [0, 1], { clamp: true });
  const y = useTransform(p, [at, 1], [18, -depth], { clamp: true });
  const scale = useTransform(p, [at, at + 0.05], [0.85, 1], { clamp: true });
  return (
    <motion.div className={`float${className ? ` ${className}` : ""}`} style={{ ...style, opacity, y, scale, rotate: tilt }}>
      {children}
    </motion.div>
  );
}

/** A tilted band of words that runs sideways as the page scrolls. */
export function Ribbon({ words, tilt = -2.5, reverse = false, tone = "acento" }: { words: string[]; tilt?: number; reverse?: boolean; tone?: "acento" | "luz" }) {
  const ref = useRef<HTMLDivElement>(null);
  const reduced = !!useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end start"] });
  const x = useTransform(scrollYProgress, (v) => `${(reverse ? -1 : 1) * (reduced ? 0 : (v - 0.5) * -28)}%`);
  const line = [...words, ...words, ...words, ...words];
  return (
    <div className={`ribbon ribbon-${tone}`} ref={ref} aria-hidden="true" style={{ "--tilt": `${tilt}deg` } as CSSProperties}>
      <motion.div className="ribbon-track" style={{ x }}>
        {line.map((w, i) => (
          <span key={i}>
            {w}
            <i />
          </span>
        ))}
      </motion.div>
    </div>
  );
}
