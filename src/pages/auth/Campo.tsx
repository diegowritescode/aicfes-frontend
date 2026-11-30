// One field of the auth forms. The dot before the label is the same light the field owns on the
// barrier, so the link between "this box" and "that light" needs no explanation.
import { Eye, EyeOff } from "lucide-react";
import { useState, type InputHTMLAttributes } from "react";
import type { Light } from "../landing/sections/Arm";

type Props = Omit<InputHTMLAttributes<HTMLInputElement>, "id" | "type"> & {
  id: string;
  label: string;
  light: Light;
  type?: "email" | "password";
  /** A line under the box: a hint, or what is wrong. */
  note?: string;
  noteIsError?: boolean;
};

export function Campo({ id, label, light, type = "email", note, noteIsError = false, ...input }: Props) {
  const [visible, setVisible] = useState(false);
  const password = type === "password";
  const noteId = note ? `${id}-nota` : undefined;
  return (
    <div className="campo" data-luz={light}>
      <label htmlFor={id}>
        <span className={`arm-light ${light}`} aria-hidden="true" />
        {label}
      </label>
      <div className="campo-caja">
        <input
          {...input}
          id={id}
          type={password && visible ? "text" : type}
          aria-describedby={noteId}
          aria-invalid={light === "wrong" || undefined}
        />
        {password ? (
          /* Instead of making everyone type blind: on a phone a password is mistyped often, and
             seeing it is the cheapest way to catch that. */
          <button
            type="button"
            className="campo-ojo"
            onClick={() => setVisible((v) => !v)}
            aria-label={visible ? "Ocultar la contraseña" : "Mostrar la contraseña"}
            aria-pressed={visible}
          >
            {visible ? <EyeOff aria-hidden="true" /> : <Eye aria-hidden="true" />}
          </button>
        ) : null}
      </div>
      {note ? (
        <p id={noteId} className={`campo-nota${noteIsError ? " malo" : ""}`}>
          {note}
        </p>
      ) : null}
    </div>
  );
}
