// Every word on the page, and where each figure comes from. Diego's rules: Colombian Spanish in
// plain words, no invented figures (examples say "ejemplo"), the honest state of the product, and
// no institution named without a public agreement.
//
// Sources:
// - 1.118 PDFs, three exercises in a year and a half, the preicfes: aicfes-backend/docs/VISION_PRODUCTO.md,
//   "El problema real". The founder took the exam in July 2026.
// - Five questions, one more per wrong answer, at most eight: movil/src/features/bloqueo/model/costoDelError.ts
//   (BASE, RECARGO_POR_FALLO, TECHO).
// - Four seconds on the explanation after a wrong answer: SEGUNDOS_DE_LECTURA, same folder.
// - Fifteen minutes of use, not of clock: MINUTOS_DESBLOQUEO in movil/src/features/offline/model/peaje.ts.
// - The shield's words: escudo.ts ("Esta app está en pausa", "Cinco preguntas y entras.", "Resolverlas").
// - 254 questions, two sessions of 4 h 30, 64 s each: presion.ts (270 min / 254).
// - 494.458 people took the Saber 11 in 2024, and the official app's 1,3 stars:
//   aicfes-backend/docs/INVESTIGACION-MERCADO.md.

export const APK_URL = "https://github.com/diegowritescode/aicfes-frontend/releases/latest";
export const WEB_URL = "https://aicfes.deviego.xyz";

export const HERO = {
  eyebrow: "Saber 11 · para Android",
  title: ["Instagram siempre gana.", "*Hasta que le pones peaje.*"],
  body:
    "AICFES se pone entre tú y la red social. Para abrirla, primero respondes cinco preguntas del Saber 11 de los temas que más te cuestan. Después tienes quince minutos.",
  primary: "Descargar para Android",
  secondary: "Ver cómo funciona",
  chips: ["5 preguntas para entrar", "15 minutos de uso", "Tú escoges qué bloquear"],
};

export const MOMENTS = [
  {
    n: "01",
    kicker: "El problema",
    title: "1.118 PDFs comprados. *Tres ejercicios resueltos.*",
    text: "El fundador de AICFES presentó el ICFES en julio de 2026. Tenía 1.118 PDFs de material oficial, y en año y medio resolvió tres ejercicios, contados con la mano. Se inscribió a un preicfes presencial, y tampoco.",
  },
  {
    n: "02",
    kicker: "El momento",
    title: "No faltaba material. *Faltaba un freno.*",
    text: "Ningún cuadernillo le gana al celular. La tarde se pierde en un segundo exacto: cuando el dedo va solo hacia Instagram. Ahí no había nada que lo detuviera.",
  },
  {
    n: "03",
    kicker: "El peaje",
    title: "Instagram sigue ahí. *Ahora cobra peaje.*",
    text: "Tú escoges qué apps poner en pausa. Cuando abres una, aparece AICFES con cinco preguntas de tus temas débiles. Respondes, y la app se abre.",
    fine: "Es autocontrol, no vigilancia: el peaje lo activas tú, sobre ti mismo.",
  },
  {
    n: "04",
    kicker: "Y entras",
    title: "Quince minutos. *De uso, no de reloj.*",
    text: "El tiempo solo corre mientras la app está abierta. Si sales a los tres minutos, te quedan doce para después. Cuando se acaban, vuelve el peaje.",
  },
];

export const NAV = [
  { href: "#momento-1", label: "La historia" },
  { href: "#precio", label: "El peaje" },
  { href: "#minutos", label: "15 minutos" },
  { href: "#entrena", label: "Entrena" },
  { href: "#estado", label: "Estado" },
];

export const DISCLAIMER =
  "AICFES es un proyecto independiente de práctica. No está afiliado al ICFES ni al Ministerio de Educación Nacional de Colombia.";
