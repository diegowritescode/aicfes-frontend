// Where everything is at story time t (0 to 5, see story.ts): the camera, the tower of PDFs, the
// phone's screen and the toll barrier. All of it is a pure function of t, so scrolling back plays
// the story backwards exactly.
import { Vector3 } from "three";
import { ease, seg, smooth } from "../story";

// The phone on its stand, and the toll barrier at its foot.
export const PHONE = new Vector3(0.52, 0.865, 0.1);
export const PHONE_TILT = -0.2;
export const BARRIER_PIVOT = new Vector3(0.62, 0.79, 0.17);
export const TOWER = new Vector3(-0.78, 0.76, -0.28);
export const TOWER_N = 150;

// ---------- The tower of PDFs ----------
export const towerGrow = (t: number) => ease(t, 0.92, 1.58);
export const opened = (t: number) => ease(t, 1.64, 1.84);
export const pdfCount = (t: number) => Math.round(1118 * towerGrow(t));

// ---------- The phone ----------
export type Screen =
  | { kind: "lock" }
  | { kind: "home"; badge: number; tap: number }
  | { kind: "shield"; press: number }
  | { kind: "question"; i: number; picked: number; slots: number; answered: number; wrongs: number; hold: number }
  | { kind: "open"; seconds: number; answered: number; right: number };

// The example toll: six questions because the second one is answered wrong (five, plus one).
export const SLOTS_AFTER_WRONG = 6;
const Q_START = 3.22;
const Q_TIMES = [3.22, 3.37, 3.56, 3.64, 3.72, 3.8, 3.88];

export function screenAt(t: number): Screen {
  if (t < 2.02) return { kind: "lock" };
  if (t < 3.0) {
    const badge = Math.min(9, Math.round(9 * ease(t, 2.1, 2.6)));
    return { kind: "home", badge, tap: ease(t, 2.78, 2.92) };
  }
  if (t < Q_START) return { kind: "shield", press: ease(t, 3.14, 3.2) };
  if (t < 3.98) {
    let i = 0;
    while (i < Q_TIMES.length - 2 && t >= Q_TIMES[i + 1]) i++;
    const local = seg(t, Q_TIMES[i], Q_TIMES[i + 1]);
    const wrong = i === 1;
    const picked = local > (wrong ? 0.35 : 0.55) ? 1 : 0;
    const answered = i + picked;
    return {
      kind: "question",
      i,
      picked,
      slots: i >= 1 && (i > 1 || picked) ? SLOTS_AFTER_WRONG : 5,
      answered: Math.min(answered, SLOTS_AFTER_WRONG),
      wrongs: i > 1 || (i === 1 && picked) ? 1 : 0,
      hold: wrong && picked ? Math.max(0, 4 - Math.floor(seg(local, 0.35, 0.95) * 4.99)) : 0,
    };
  }
  return { kind: "open", seconds: Math.round(15 * 60 - 40 * ease(t, 4.12, 5)), answered: SLOTS_AFTER_WRONG, right: SLOTS_AFTER_WRONG - 1 };
}

/** How many of the barrier's lights are on, and how many there are. */
export function lightsAt(t: number): { slots: number; lit: number; wrongAt: number } {
  const s = screenAt(t);
  if (s.kind === "question") return { slots: s.slots, lit: s.answered, wrongAt: 1 };
  if (s.kind === "open") return { slots: SLOTS_AFTER_WRONG, lit: SLOTS_AFTER_WRONG, wrongAt: 1 };
  return { slots: 5, lit: 0, wrongAt: -1 };
}

/** The barrier arm's angle: up (open) until the toll, down across the phone, up again once paid. */
export function barrierAngle(t: number) {
  const down = ease(t, 2.98, 3.12) * (1 - ease(t, 3.96, 4.12));
  return (Math.PI / 2) * 0.92 * (1 - down);
}

// ---------- Camera ----------
type Shot = { t: number; pos: [number, number, number]; target: [number, number, number] };

const SHOTS: Shot[] = [
  { t: 0.5, pos: [-1.95, 1.72, 3.05], target: [0.05, 1.08, -0.1] },
  { t: 0.95, pos: [-1.55, 1.5, 2.25], target: [-0.55, 1.3, -0.3] },
  { t: 1.58, pos: [-1.05, 1.32, 1.6], target: [-0.74, 1.92, -0.3] },
  { t: 1.86, pos: [-1.12, 1.22, 1.42], target: [-0.76, 1.24, -0.3] },
  { t: 2.15, pos: [0.05, 1.08, 1.1], target: [0.48, 0.88, 0.08] },
  { t: 2.85, pos: [0.36, 0.97, 0.66], target: [0.53, 0.865, 0.1] },
  { t: 3.1, pos: [0.49, 0.9, 0.5], target: [0.535, 0.858, 0.1] },
  { t: 3.9, pos: [0.5, 0.9, 0.48], target: [0.535, 0.856, 0.1] },
  { t: 4.2, pos: [0.44, 0.93, 0.58], target: [0.53, 0.86, 0.1] },
  { t: 4.75, pos: [-1.7, 1.62, 2.6], target: [0.1, 1.02, -0.1] },
  { t: 5.0, pos: [-1.72, 1.63, 2.63], target: [0.1, 1.02, -0.1] },
];

const a = new Vector3();
const b = new Vector3();

export function cameraAt(t: number, pos: Vector3, target: Vector3, k: number) {
  let i = 0;
  while (i < SHOTS.length - 2 && t > SHOTS[i + 1].t) i++;
  const s0 = SHOTS[i];
  const s1 = SHOTS[i + 1];
  const u = smooth(seg(t, s0.t, s1.t));
  pos.lerpVectors(a.fromArray(s0.pos), b.fromArray(s1.pos), u);
  target.lerpVectors(a.fromArray(s0.target), b.fromArray(s1.target), u);
  // Portrait screens see less sideways, so the camera steps back along its own line of sight.
  if (k !== 1) pos.sub(target).multiplyScalar(k).add(target);
}
