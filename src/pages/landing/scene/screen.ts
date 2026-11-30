// The phone's screen, drawn on a canvas and used as a texture. It only redraws when what it shows
// changes. The shield's words are the app's own (escudo.ts); the questions are examples.
import { CanvasTexture, SRGBColorSpace } from "three";
import { C } from "./palette";
import type { Screen } from "./timeline";

export const SW = 540;
export const SH = 1140;

const display = (w: number, s: number) => `${w} ${s}px "Nunito Variable", "Nunito", "Avenir Next", system-ui, sans-serif`;
const body = (w: number, s: number) => `${w} ${s}px "Inter Variable", "Inter", "Helvetica Neue", Arial, sans-serif`;
const mono = (w: number, s: number) => `${w} ${s}px "JetBrains Mono Variable", ui-monospace, Menlo, monospace`;

type Q = { area: string; text: string; options: string[]; correct: number; pick: number; why?: string };

export const QUESTIONS: Q[] = [
  { area: "Matemáticas", text: "Cada 5 preguntas respondidas dan 15 minutos de uso. ¿Cuántos minutos dan 20 preguntas?", options: ["45", "60", "75", "100"], correct: 1, pick: 1 },
  {
    area: "Lectura crítica",
    text: "En «No me faltó material: me faltó un freno», ¿qué hacen los dos puntos?",
    options: ["Introducen una explicación", "Separan dos ideas opuestas", "Abren una enumeración", "Marcan una cita"],
    correct: 0,
    pick: 1,
    why: "Lo que sigue a los dos puntos explica lo anterior: dice qué faltaba en vez del material.",
  },
  { area: "Ciencias naturales", text: "¿Qué le pasa al agua cuando hierve?", options: ["Se descompone", "Pasa de líquido a gas", "Gana masa", "Se vuelve más densa"], correct: 1, pick: 1 },
  { area: "Sociales y ciudadanas", text: "¿Qué rama del poder público hace las leyes en Colombia?", options: ["Ejecutiva", "Judicial", "Legislativa", "Electoral"], correct: 2, pick: 2 },
  { area: "Inglés", text: "Choose the correct option: She ___ to school every day.", options: ["go", "goes", "going", "gone"], correct: 1, pick: 1 },
  { area: "Matemáticas", text: "Si 3x + 2 = 11, ¿cuánto vale x?", options: ["2", "3", "4", "5"], correct: 1, pick: 1 },
];

function wrap(ctx: CanvasRenderingContext2D, text: string, maxW: number) {
  const words = text.split(" ");
  const lines: string[] = [];
  let line = "";
  for (const w of words) {
    const test = line ? `${line} ${w}` : w;
    if (ctx.measureText(test).width > maxW && line) {
      lines.push(line);
      line = w;
    } else line = test;
  }
  if (line) lines.push(line);
  return lines;
}

function pill(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
}

export function makeScreen() {
  const canvas = document.createElement("canvas");
  canvas.width = SW;
  canvas.height = SH;
  const ctx = canvas.getContext("2d")!;
  const texture = new CanvasTexture(canvas);
  texture.colorSpace = SRGBColorSpace;
  texture.anisotropy = 4;
  let lastKey = "";

  function statusBar(dark: boolean) {
    ctx.fillStyle = dark ? "rgba(255,255,255,0.92)" : C.ink;
    ctx.font = body(600, 26);
    ctx.textAlign = "left";
    ctx.fillText("4:47", 40, 58);
    // Signal and battery, drawn.
    ctx.fillRect(SW - 128, 40, 8, 18);
    ctx.fillRect(SW - 116, 34, 8, 24);
    ctx.fillRect(SW - 104, 28, 8, 30);
    pill(ctx, SW - 84, 32, 46, 24, 6);
    ctx.lineWidth = 2.5;
    ctx.strokeStyle = ctx.fillStyle as string;
    ctx.stroke();
    ctx.fillRect(SW - 80, 36, 30, 16);
  }

  function lock() {
    const g = ctx.createLinearGradient(0, 0, 0, SH);
    g.addColorStop(0, "#7b69ea");
    g.addColorStop(1, "#c9c0fb");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, SW, SH);
    statusBar(true);
    ctx.fillStyle = C.capa;
    ctx.textAlign = "center";
    ctx.font = display(800, 168);
    ctx.fillText("4:47", SW / 2, 330);
    ctx.font = body(500, 30);
    ctx.fillText("martes, por la tarde", SW / 2, 384);
    ctx.font = body(500, 24);
    ctx.globalAlpha = 0.85;
    ctx.fillText("Desliza para abrir", SW / 2, SH - 90);
    ctx.globalAlpha = 1;
  }

  function home(badge: number, tap: number) {
    const g = ctx.createLinearGradient(0, 0, SW, SH);
    g.addColorStop(0, "#e9e5fd");
    g.addColorStop(1, "#d5cdfb");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, SW, SH);
    statusBar(false);
    const names = ["Cámara", "Fotos", "Mensajes", "Música", "Mapas", "Notas", "Reloj", "Ajustes", "Correo", "Calendario", "Instagram", "Clima"];
    /* Invented icons for a phone's home screen: scenery, with no role in the
       design system. The first grey used to be #8c8a9e, which is the token
       `bordeControl` — the same value by accident, and that is how a change to
       an input's border quietly repaints a fake Camera icon. */
    const colors = ["#8d8b9d", "#b4a9f0", "#7fb59a", "#e0a26a", "#88a9e6", "#e6cf72", "#5f5d70", "#a7a5b6", "#7ea0d8", "#d98a8f", "", "#86c5e0"];
    const size = 96;
    const gapX = (SW - 4 * size) / 5;
    for (let i = 0; i < names.length; i++) {
      const col = i % 4;
      const row = Math.floor(i / 4);
      const x = gapX + col * (size + gapX);
      const y = 150 + row * 170;
      if (names[i] === "Instagram") {
        // A social app, drawn generically: a warm gradient and a heart.
        const gg = ctx.createLinearGradient(x, y + size, x + size, y);
        gg.addColorStop(0, "#f2a541");
        gg.addColorStop(0.5, "#e2456f");
        gg.addColorStop(1, "#8b4be0");
        ctx.fillStyle = gg;
        pill(ctx, x, y, size, size, 26);
        ctx.fill();
        ctx.fillStyle = C.capa;
        ctx.font = display(800, 54);
        ctx.textAlign = "center";
        ctx.fillText("♥", x + size / 2, y + size / 2 + 19);
        if (badge > 0) {
          ctx.fillStyle = C.alerta;
          ctx.beginPath();
          ctx.arc(x + size - 4, y + 6, 22, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = "#fff";
          ctx.font = body(700, 24);
          ctx.fillText(badge >= 9 ? "9+" : String(badge), x + size - 4, y + 15);
        }
        if (tap > 0 && tap < 1) {
          ctx.strokeStyle = `rgba(255,255,255,${1 - tap})`;
          ctx.lineWidth = 6;
          ctx.beginPath();
          ctx.arc(x + size / 2, y + size / 2, 30 + tap * 70, 0, Math.PI * 2);
          ctx.stroke();
        }
      } else {
        ctx.fillStyle = colors[i];
        pill(ctx, x, y, size, size, 26);
        ctx.fill();
      }
      ctx.fillStyle = C.ink;
      ctx.font = body(500, 20);
      ctx.textAlign = "center";
      ctx.fillText(names[i], x + size / 2, y + size + 32);
    }
    // Dock
    ctx.fillStyle = "rgba(255,255,255,0.55)";
    pill(ctx, 30, SH - 170, SW - 60, 130, 40);
    ctx.fill();
  }

  function brandHeader() {
    // The mark (brand/aicfes-mark.svg), drawn from the same paths.
    ctx.save();
    ctx.translate(36, 88);
    ctx.scale(0.8, 0.8);
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    ctx.strokeStyle = C.acento;
    ctx.lineWidth = 8.6;
    ctx.stroke(new Path2D("M14.5 52.5L32 12.5L49.5 52.5"));
    ctx.strokeStyle = C.ink;
    ctx.lineWidth = 6.2;
    ctx.stroke(new Path2D("M21 37.6L55.2 27.6"));
    ctx.fillStyle = C.luzDePaso;
    ctx.beginPath();
    ctx.arc(57.4, 26.9, 4.4, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
    ctx.textAlign = "left";
    ctx.fillStyle = C.ink;
    ctx.font = display(900, 30);
    ctx.fillText("AICFES", 98, 129);
  }

  function shield(press: number) {
    ctx.fillStyle = C.bg;
    ctx.fillRect(0, 0, SW, SH);
    statusBar(false);
    brandHeader();
    // Pause sign
    ctx.fillStyle = C.acentoSuave;
    ctx.beginPath();
    ctx.arc(SW / 2, 360, 104, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = C.acento;
    pill(ctx, SW / 2 - 38, 310, 26, 100, 8);
    ctx.fill();
    pill(ctx, SW / 2 + 12, 310, 26, 100, 8);
    ctx.fill();
    ctx.textAlign = "center";
    ctx.fillStyle = C.ink;
    ctx.font = display(800, 52);
    ctx.fillText("Esta app está", SW / 2, 560);
    ctx.fillText("en pausa", SW / 2, 620);
    ctx.fillStyle = C.textoApagado;
    ctx.font = body(500, 30);
    ctx.fillText("Cinco preguntas y entras.", SW / 2, 680);
    ctx.fillStyle = press > 0.5 ? C.acentoTexto : C.acento;
    pill(ctx, 48, SH - 250, SW - 96, 96, 48);
    ctx.fill();
    ctx.fillStyle = "#fff";
    ctx.font = body(700, 32);
    ctx.fillText("Resolverlas", SW / 2, SH - 190);
    ctx.fillStyle = C.acentoTexto;
    ctx.font = body(600, 28);
    ctx.fillText("Ver opciones", SW / 2, SH - 110);
  }

  function question(s: Extract<Screen, { kind: "question" }>) {
    const q = QUESTIONS[s.i];
    ctx.fillStyle = C.bg;
    ctx.fillRect(0, 0, SW, SH);
    statusBar(false);
    // Slots: one per question owed; a wrong answer added the sixth.
    const n = s.slots;
    const gap = 10;
    const w = (SW - 80 - gap * (n - 1)) / n;
    for (let k = 0; k < n; k++) {
      const done = k < s.answered;
      const wrong = done && k === 1;
      ctx.fillStyle = done ? (wrong ? C.fallo : C.ganado) : k === s.i ? C.acento : "#e3e1ee";
      pill(ctx, 40 + k * (w + gap), 96, w, 12, 6);
      ctx.fill();
    }
    ctx.textAlign = "left";
    ctx.fillStyle = C.textoApagado;
    ctx.font = mono(500, 22);
    ctx.fillText(`Pregunta ${s.i + 1} de ${n} · ejemplo`, 40, 158);
    ctx.fillStyle = C.acento;
    ctx.font = body(700, 24);
    ctx.fillText(q.area.toUpperCase(), 40, 200);
    ctx.fillStyle = C.ink;
    ctx.font = display(800, 38);
    const lines = wrap(ctx, q.text, SW - 80);
    lines.forEach((l, j) => ctx.fillText(l, 40, 262 + j * 48));
    let y = 262 + lines.length * 48 + 30;
    const answered = s.picked === 1;
    q.options.forEach((o, j) => {
      const isPick = answered && j === q.pick;
      const isRight = answered && j === q.correct;
      const wrongPick = isPick && q.pick !== q.correct;
      ctx.fillStyle = wrongPick ? C.falloSuave : isRight ? C.ganadoSuave : C.capa;
      pill(ctx, 40, y, SW - 80, 84, 22);
      ctx.fill();
      ctx.lineWidth = 3;
      ctx.strokeStyle = wrongPick ? C.fallo : isRight ? C.ganado : "#e3e1ee";
      ctx.stroke();
      ctx.fillStyle = wrongPick ? C.fallo : isRight ? C.ganado : C.acento;
      ctx.font = display(800, 28);
      ctx.fillText(String.fromCharCode(65 + j), 66, y + 53);
      ctx.fillStyle = C.ink;
      ctx.font = body(500, 27);
      ctx.fillText(o, 108, y + 53);
      y += 100;
    });
    if (answered && q.why) {
      ctx.fillStyle = C.falloSuave;
      ctx.font = body(500, 24);
      const porQue = wrap(ctx, q.why, SW - 128);
      // Sized to its text, and never past the button. A fixed 168 ran from y + 4
      // to 1008 with this question, while the button starts at SH - 150 = 990.
      const altoCaja = Math.min(64 + porQue.length * 32 + 16, SH - 174 - (y + 4));
      pill(ctx, 40, y + 4, SW - 80, altoCaja, 22);
      ctx.fill();
      ctx.fillStyle = C.fallo;
      ctx.font = body(700, 24);
      ctx.fillText("Por qué no", 64, y + 46);
      ctx.fillStyle = C.ink;
      ctx.font = body(500, 24);
      porQue.forEach((l, j) => ctx.fillText(l, 64, y + 84 + j * 32));
      // On the same line as the heading, right-aligned, because there is no room
      // anywhere else. The box runs from y + 4 to y + 172 and the button starts at
      // SH - 150 = 990; with this question y is 836, so the box ends at 1008 and
      // already overlaps the button's top. Below the heading was the original bug
      // (drawn at SH - 180 = 960, inside the box); below the box is under the
      // button. Measured, not guessed.
      ctx.fillStyle = C.fallo;
      ctx.font = body(600, 20);
      ctx.textAlign = "right";
      ctx.fillText("+1 pregunta", SW - 64, y + 46);
      ctx.fillStyle = s.hold > 0 ? "#c9c4ea" : C.acento;
      pill(ctx, 40, SH - 150, SW - 80, 92, 46);
      ctx.fill();
      ctx.fillStyle = "#fff";
      ctx.font = body(700, 30);
      ctx.textAlign = "center";
      ctx.fillText(s.hold > 0 ? `Lee la explicación · ${s.hold} s` : "Siguiente", SW / 2, SH - 92);
      ctx.textAlign = "left";
    }
  }

  function open(seconds: number, answered: number, right: number) {
    ctx.fillStyle = C.bg;
    ctx.fillRect(0, 0, SW, SH);
    statusBar(false);
    brandHeader();
    const cx = SW / 2;
    const cy = 440;
    const r = 170;
    ctx.lineWidth = 26;
    ctx.lineCap = "round";
    ctx.strokeStyle = "#e3e1ee";
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.stroke();
    ctx.strokeStyle = C.ganado;
    ctx.beginPath();
    ctx.arc(cx, cy, r, -Math.PI / 2, -Math.PI / 2 + (Math.PI * 2 * seconds) / 900);
    ctx.stroke();
    ctx.fillStyle = C.ink;
    ctx.textAlign = "center";
    ctx.font = display(800, 96);
    const mm = Math.floor(seconds / 60);
    const ss = String(seconds % 60).padStart(2, "0");
    ctx.fillText(`${mm}:${ss}`, cx, cy + 30);
    ctx.fillStyle = C.textoApagado;
    ctx.font = body(600, 26);
    ctx.fillText("de uso", cx, cy + 76);
    ctx.fillStyle = C.ink;
    ctx.font = display(800, 42);
    ctx.fillText("Instagram está abierto", cx, 730);
    ctx.fillStyle = C.textoApagado;
    ctx.font = body(500, 26);
    ctx.fillText("El tiempo solo corre mientras lo usas.", cx, 782);
    ctx.fillStyle = C.acentoSuave;
    pill(ctx, 48, SH - 200, SW - 96, 110, 28);
    ctx.fill();
    ctx.fillStyle = C.acentoTexto;
    ctx.font = body(600, 26);
    ctx.fillText(`${answered} respondidas · ${right} acertadas`, cx, SH - 154);
    ctx.fillStyle = C.textoApagado;
    ctx.font = body(500, 22);
    ctx.fillText("Tus temas débiles se actualizaron", cx, SH - 118);
  }

  function draw(s: Screen) {
    const key = JSON.stringify(s);
    if (key === lastKey) return;
    lastKey = key;
    ctx.save();
    if (s.kind === "lock") lock();
    else if (s.kind === "home") home(s.badge, s.tap);
    else if (s.kind === "shield") shield(s.press);
    else if (s.kind === "question") question(s);
    else open(s.seconds, s.answered, s.right);
    ctx.restore();
    texture.needsUpdate = true;
  }

  return { texture, draw };
}
