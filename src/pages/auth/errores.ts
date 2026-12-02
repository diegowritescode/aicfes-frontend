// What a failed login or sign-up says, in Spanish. The server answers in English ("Email or password is
// incorrect.") and the old pages printed that message as it came, to Colombian students. The codes
// are aicfes-backend/src/auth: INVALID_CREDENTIALS, EMAIL_IN_USE and VALIDATION_ERROR. LOGIN_ERROR
// and REGISTER_ERROR are what services/api.ts returns when no answer arrived at all.

export type Falla = {
  mensaje: string;
  /** Which lights go amber. None when the data was fine and the network was not. */
  culpa: "correo" | "clave" | "ambos" | null;
  /** Shown only for errors with no wording of their own, so a screenshot still says what happened. */
  codigo?: string;
};

export function explicar(error: { code?: string; message: string } | undefined, donde: "entrar" | "crear"): Falla {
  switch (error?.code) {
    case "INVALID_CREDENTIALS":
      /* The server does not say which one, on purpose: saying "that email has no account" would tell
         anyone which emails do. So neither do we, and both lights go amber. */
      return { mensaje: "El correo o la contraseña no coinciden.", culpa: "ambos" };
    case "EMAIL_IN_USE":
      return { mensaje: "Ese correo ya tiene una cuenta. Entra con él.", culpa: "correo" };
    case "EMAIL_SIN_VERIFICAR":
      /* Password was right; the account is just not confirmed yet. Point at
         the email, not the credentials, and leave the lights alone. The
         backend already resent the link on this attempt. */
      return {
        mensaje: "Confirma tu correo para entrar. Te reenviamos el enlace; revisa tu bandeja y el spam.",
        culpa: null,
      };
    case "VALIDATION_ERROR":
      return {
        mensaje: "Revisa el correo, y que la contraseña tenga al menos 8 caracteres.",
        culpa: "ambos",
      };
    case "LOGIN_ERROR":
    case "REGISTER_ERROR":
      return { mensaje: "No pudimos hablar con el servidor. Revisa tu conexión y vuelve a intentar.", culpa: null };
    default:
      return {
        mensaje:
          donde === "entrar"
            ? "No pudimos abrir tu sesión. Vuelve a intentar en un momento."
            : "No pudimos crear la cuenta. Vuelve a intentar en un momento.",
        culpa: null,
        codigo: error?.code,
      };
  }
}
