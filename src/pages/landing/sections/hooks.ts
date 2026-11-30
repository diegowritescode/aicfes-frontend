// Hooks and the scene context shared by the scenes below the 3D story (copied from the Zyrcle landing).
import { motionValue, useMotionValueEvent, useTransform, type MotionValue } from "framer-motion";
import { createContext, useContext, useLayoutEffect, useRef, useState, type RefObject } from "react";

export type Tone = "light" | "dark";

export type SceneCtx = { progress: MotionValue<number>; enter: MotionValue<number>; reduced: boolean };
export const Ctx = createContext<SceneCtx | null>(null);
export const useScene = () => {
  const c = useContext(Ctx);
  if (!c) throw new Error("useScene outside a Scene");
  return c;
};

/** A progress value that is always finished: what reduced motion shows. */
export const DONE = motionValue(1);

/** The size of an element, kept current. */
export function useBox<T extends HTMLElement | SVGElement>(): [RefObject<T>, { w: number; h: number }] {
  const ref = useRef<T>(null);
  const [box, setBox] = useState({ w: 0, h: 0 });
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    const read = () => {
      const r = el.getBoundingClientRect();
      setBox((b) => (Math.abs(b.w - r.width) < 1 && Math.abs(b.h - r.height) < 1 ? b : { w: r.width, h: r.height }));
    };
    read();
    const ro = new ResizeObserver(read);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  return [ref, box];
}

/** Which step a progress value is in, given where each step after the first begins. */
export function useStep(p: MotionValue<number>, cuts: number[]) {
  const pick = (v: number) => cuts.filter((c) => v >= c).length;
  const [step, setStep] = useState(() => pick(p.get()));
  useMotionValueEvent(p, "change", (v) => {
    const s = pick(v);
    setStep((old) => (old === s ? old : s));
  });
  return step;
}

/** 0 to 1 as p goes from a to b. */
export function useSeg(p: MotionValue<number>, a: number, b: number) {
  return useTransform(p, [a, b], [0, 1], { clamp: true });
}

/**
 * Keeps a pinned scene's drawing in the room its copy leaves, at any screen height.
 *
 * On a phone the title sits at the top and the steps at the bottom, and the drawing goes between
 * them. Centring it at a fixed share of the screen only worked down to about 844 px: on an 800 px
 * phone with the browser bar showing, the panel climbed over the title. So this measures where the
 * title ends and the steps begin, centres the drawing there, and shrinks it when it does not fit.
 * On a wide screen the room is the whole height below the floating nav.
 *
 * The drawing is measured at its tallest (the wrong-answer explanation open), so it never changes
 * size while the visitor scrolls. It is measured again only when the screen, the title or the steps
 * change size, which includes the fonts arriving.
 */
export function useArtFit(pin: RefObject<HTMLElement>, off: boolean) {
  useLayoutEffect(() => {
    const root = pin.current;
    const art = root?.querySelector<HTMLElement>(".stage");
    const title = root?.querySelector<HTMLElement>(".rs-title");
    const steps = root?.querySelector<HTMLElement>(".rs-steps");
    if (off || !root || !art || !title || !steps) return;
    const GAP = 14;
    const NAV = 84;
    let frame = 0;
    const fit = () => {
      frame = 0;
      const box = root.getBoundingClientRect();
      const narrow = box.width < 860;
      art.classList.add("fit-measure");
      const h = art.offsetHeight;
      art.classList.remove("fit-measure");
      const top = narrow ? title.getBoundingClientRect().bottom - box.top + GAP : NAV;
      const bottom = narrow ? steps.getBoundingClientRect().top - box.top - GAP : box.height - GAP;
      const room = Math.max(0, bottom - top);
      const s = h > 0 ? Math.min(1, room / h) : 1;
      art.style.setProperty("--fit-top", `${Math.round(top + (room - h * s) / 2)}px`);
      art.style.setProperty("--fit-s", s.toFixed(3));
      art.classList.add("fit");
    };
    const later = () => {
      if (!frame) frame = requestAnimationFrame(fit);
    };
    fit();
    const ro = new ResizeObserver(later);
    [root, title, steps].forEach((el) => ro.observe(el));
    document.fonts?.ready.then(later);
    return () => {
      ro.disconnect();
      cancelAnimationFrame(frame);
      art.classList.remove("fit");
    };
  }, [pin, off]);
}

/** True below the width where scenes stack their text over the drawing. */
export function useNarrow(w: number) {
  return w > 0 && w < 860;
}
