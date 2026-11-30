// The scene's colours. Two kinds, and the difference matters: the roles the design system owns
// are READ from it, so moving a token moves the scene; the warm neutrals of a room in the
// afternoon (wood, sky, ceramic, lamp) are scenery and have no role to read, so they are written
// here. Writing a token's value out by hand is how a design system quietly stops being one —
// `disciplina-de-tokens.test.ts` is the guard that caught exactly that in this file.
import { color, colorDeArea } from "../../../shared/ui/tokens";

export const C = {
  // Roles, from tokens.ts.
  bg: color.fondo,
  ink: color.texto,
  acento: color.acento,
  acentoSuave: color.acentoSuave,
  acentoTexto: color.acentoTexto,
  luzDePaso: color.luzDePaso,
  ganado: color.ganado,
  ganadoSuave: color.ganadoSuave,
  fallo: color.fallo,
  falloSuave: color.falloSuave,
  alerta: color.alerta,
  capa: color.capa,
  textoApagado: color.textoApagado,
  bordeControl: color.bordeControl,
  // Scenery. A room, not an interface: no token names a wooden desk.
  wall: "#ecebf6",
  wallShade: "#dedcef",
  floor: "#d9d3e6",
  wood: "#d8bf9c",
  woodDark: "#b99a72",
  paper: "#fbfaf7",
  paperShade: "#ebe8e0",
  lamp: "#3a3850",
  metal: "#bfc0cc",
  phone: "#22212c",
  plant: "#4f8a5b",
  pot: "#c9b9a6",
  sky: "#cfd8f6",
  /* Plain white for paper and the barrier's stripes. Equal to the token
     `sobreGanado` by coincidence, not by meaning: that token is the ink on a
     correct answer. Named separately so moving one never moves the other. */
  blanco: "#ffffff",
  /* The closing section's ground. The app is light only
     (userInterfaceStyle: "light"), so the system names no dark surface and
     this landing's own is defined here rather than invented in a page. */
  oscuro: "#17142e",
};

// One colour per area of the Saber 11, for the covers in the tower of PDFs. The first four are
// the system's; the fifth is the blue the app uses for Matemáticas.
export const AREAS = [color.acento, color.fallo, color.ganado, color.alerta, colorDeArea.MAT];
