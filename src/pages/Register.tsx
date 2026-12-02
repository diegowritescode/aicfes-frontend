import { useReducedMotion } from 'framer-motion';
import { useEffect, useRef, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '@/context/AuthContext';
import { Campo } from './auth/Campo';
import { explicar, type Falla } from './auth/errores';
import { MINIMO_CLAVE, claveLista, correoListo, luz, repeticion } from './auth/luces';
import { PASO_MS, Puerta } from './auth/Puerta';

type Foco = 'email' | 'password' | 'passwordConfirm' | null;

export default function Register() {
  const navigate = useNavigate();
  const location = useLocation();
  const { register, isAuthenticated } = useAuth();
  const reduced = !!useReducedMotion();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [passwordConfirm, setPasswordConfirm] = useState('');
  const [focus, setFocus] = useState<Foco>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [falla, setFalla] = useState<Falla | null>(null);
  const [open, setOpen] = useState(false);
  const [shakes, setShakes] = useState(0);
  /* Set when the account was created but waits on email confirmation: the
     page then shows a "check your email" panel instead of signing in. */
  const [pendiente, setPendiente] = useState<{ email: string; correoEnviado: boolean } | null>(null);
  /* See Login: set before the request so the barrier gets to lift. */
  const entering = useRef(false);
  const timer = useRef<number>();

  const redirectTarget = (location.state as { from?: string } | null)?.from || '/dashboard';

  useEffect(() => {
    if (isAuthenticated && !entering.current) {
      navigate(redirectTarget);
    }
  }, [isAuthenticated, navigate, redirectTarget]);

  useEffect(() => () => window.clearTimeout(timer.current), []);

  const edit = (set: (v: string) => void) => (e: React.ChangeEvent<HTMLInputElement>) => {
    set(e.target.value);
    if (falla) setFalla(null);
  };

  const match = repeticion(password, passwordConfirm);

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    setFalla(null);
    if (password !== passwordConfirm) {
      setFalla({ mensaje: 'Las contraseñas no coinciden.', culpa: null });
      setShakes((n) => n + 1);
      return;
    }
    const timezone = Intl.DateTimeFormat().resolvedOptions().timeZone || 'America/Bogota';
    setIsLoading(true);
    entering.current = true;
    const result = await register({ email: email.trim(), password, timezone });
    if (!result.ok) {
      entering.current = false;
      setIsLoading(false);
      setFalla(explicar(result.error, 'crear'));
      setShakes((n) => n + 1);
      return;
    }
    /* Verification on: no session yet. Do not navigate — show the
       "check your email" panel. The lights stay green and the barrier
       lifts, but the way leads to the inbox, not the dashboard. */
    if (result.pending) {
      setIsLoading(false);
      setPendiente({ email: email.trim(), correoEnviado: result.pending.correoEnviado });
      setOpen(true);
      return;
    }
    setOpen(true);
    timer.current = window.setTimeout(() => navigate(redirectTarget), reduced ? 0 : PASO_MS);
  };

  const culpa = falla?.culpa;
  const lights = [
    luz({ listo: correoListo(email), malo: culpa === 'correo' || culpa === 'ambos', enFoco: focus === 'email' }),
    luz({ listo: claveLista(password), malo: culpa === 'clave' || culpa === 'ambos', enFoco: focus === 'password' }),
    luz({
      listo: match === 'igual' && claveLista(password),
      malo: match === 'distinta',
      enFoco: focus === 'passwordConfirm',
    }),
  ];

  const faltan = MINIMO_CLAVE - password.length;
  const passwordNote =
    password && faltan > 0
      ? `Te ${faltan === 1 ? 'falta 1 carácter' : `faltan ${faltan} caracteres`}.`
      : `Mínimo ${MINIMO_CLAVE} caracteres.`;

  return (
    <Puerta
      eyebrow="Crear cuenta"
      title="Empieza hoy,"
      accent="no el lunes."
      subtitle="Un correo y una contraseña. Sin tarjeta y sin letra chiquita."
      gateTitle="Tres luces"
      gateAccent="y adentro."
      gateText="Cada dato que llenas prende una luz. Con las tres en verde, la barrera sube. Como en la app, pero hoy sin preguntas."
      lights={open ? ['ok', 'ok', 'ok'] : lights}
      open={open}
      shakes={shakes}
      footer={
        <p>
          ¿Ya tienes cuenta? <Link to="/login">Entra aquí</Link>
        </p>
      }
    >
      {pendiente ? (
        <div className="auth-form" role="status" aria-live="polite">
          <h2 className="auth-confirm-title">Revisa tu correo</h2>
          <p className="auth-confirm-text">
            {pendiente.correoEnviado ? (
              <>
                Te enviamos un enlace a <strong>{pendiente.email}</strong>. Ábrelo
                para confirmar tu cuenta y entrar. Si no lo ves, mira en el spam.
              </>
            ) : (
              <>
                Creamos tu cuenta, pero no pudimos enviar el correo de
                confirmación a <strong>{pendiente.email}</strong> en este momento.
                Intenta entrar en un momento y te reenviaremos el enlace.
              </>
            )}
          </p>
          <Link to="/login" className="btn primary auth-go">
            Ir a entrar
          </Link>
        </div>
      ) : (
      <form onSubmit={handleSubmit} className="auth-form">
        {falla ? (
          <p className="auth-error" role="alert">
            <span>
              {falla.mensaje}
              {culpa === 'correo' ? (
                <>
                  {' '}
                  <Link to="/login">Ir a entrar</Link>
                </>
              ) : null}
              {falla.codigo ? <small>Código: {falla.codigo}</small> : null}
            </span>
          </p>
        ) : null}

        <Campo
          id="email"
          label="Correo"
          type="email"
          light={lights[0]}
          autoComplete="email"
          inputMode="email"
          required
          value={email}
          onChange={edit(setEmail)}
          onFocus={() => setFocus('email')}
          onBlur={() => setFocus(null)}
          placeholder="tucorreo@ejemplo.com"
        />

        <Campo
          id="password"
          label="Contraseña"
          type="password"
          light={lights[1]}
          autoComplete="new-password"
          required
          minLength={MINIMO_CLAVE}
          value={password}
          onChange={edit(setPassword)}
          onFocus={() => setFocus('password')}
          onBlur={() => setFocus(null)}
          placeholder="Que no sea tu fecha de nacimiento"
          note={passwordNote}
        />

        <Campo
          id="passwordConfirm"
          label="Repítela"
          type="password"
          light={lights[2]}
          autoComplete="new-password"
          required
          value={passwordConfirm}
          onChange={edit(setPasswordConfirm)}
          onFocus={() => setFocus('passwordConfirm')}
          onBlur={() => setFocus(null)}
          placeholder="La misma de arriba"
          note={match === 'distinta' ? 'No es igual a la de arriba.' : undefined}
          noteIsError
        />

        <button type="submit" disabled={isLoading} className="btn primary auth-go" data-paso={open || undefined}>
          {open ? 'Adelante' : isLoading ? 'Creando tu cuenta…' : 'Crear mi cuenta gratis'}
        </button>

        <p className="auth-fine">
          AICFES es una plataforma de práctica independiente, sin relación con el ICFES.
        </p>
      </form>
      )}
    </Puerta>
  );
}
