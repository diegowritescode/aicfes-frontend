// What the barrier on /login and /registro shows. Each field owns one light: green when the field is
// ready to send, amber when the server said it is wrong (or the repeated password stopped matching),
// a ring on the field being typed in, and off otherwise. The rules here are what the server checks
// (aicfes-backend/src/auth/dto: an email, and a password of at least 8), so a green light never
// promises something the server will refuse for its shape. Whether the password is the RIGHT one is
// only the server's to say.
import type { Light } from "../landing/sections/Arm";

/** The shortest password the server accepts, on both login and register. */
export const MINIMO_CLAVE = 8;

/** One field's light. */
export function luz({ listo, malo = false, enFoco }: { listo: boolean; malo?: boolean; enFoco: boolean }): Light {
  if (malo) return "wrong";
  if (listo) return "ok";
  return enFoco ? "next" : "off";
}

/** Something@something.tld. Loose on purpose: the browser and the server both check it again. */
export function correoListo(correo: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(correo.trim());
}

export function claveLista(clave: string): boolean {
  return clave.length >= MINIMO_CLAVE;
}

/**
 * How the repeated password compares with the first one, while it is being typed.
 *
 * It turns amber the moment it stops being the start of the first one, not only when it is complete:
 * a teenager on a phone who mistypes the third letter learns it at the third letter. There is no way
 * to recover a password in this app yet, so a typo at sign-up is an account nobody can open.
 */
export function repeticion(clave: string, otra: string): "vacia" | "va-bien" | "igual" | "distinta" {
  if (!otra) return "vacia";
  if (otra === clave) return "igual";
  return clave.startsWith(otra) ? "va-bien" : "distinta";
}

export function cuantasVerdes(luces: Light[]): number {
  return luces.filter((l) => l === "ok").length;
}
