// The toll barrier in 2D, the page's one motif below the 3D scene: a striped arm with one light
// per question owed. Lights are "ok", "wrong", "next" or "off"; extra slots can be ghosts (the cap).
import { motion, type MotionValue } from "framer-motion";
import type { CSSProperties } from "react";

export type Light = "ok" | "wrong" | "next" | "off" | "ghost" | "none";

export function Arm({
  lights,
  rotate,
  width,
  grow,
  className,
}: {
  lights: Light[];
  rotate?: MotionValue<number>;
  /** Bar length in px. Leave it out to take `--w` from the stylesheet, which can change it by screen size. */
  width?: number;
  grow?: MotionValue<number>;
  className?: string;
}) {
  return (
    <div className={`arm${className ? ` ${className}` : ""}`} style={width === undefined ? undefined : ({ "--w": `${width}px` } as CSSProperties)}>
      <div className="arm-post" />
      <motion.div className="arm-bar" style={{ rotate: rotate ?? 0, scaleX: grow ?? 1 }}>
        <div className="arm-stripes" />
        <div className="arm-lights">
          {lights.map((l, i) => (
            <span key={i} className={`arm-light ${l}`} />
          ))}
        </div>
        <span className="arm-hub" />
      </motion.div>
    </div>
  );
}
