import { useReducedMotion } from 'framer-motion';
import { useEffect, useRef, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '@/context/AuthContext';
import { Campo } from './auth/Campo';
import { explicar, type Falla } from './auth/errores';
import { claveLista, correoListo, luz } from './auth/luces';
import { PASO_MS, Puerta } from './auth/Puerta';

export default function Login() {
  const navigate = useNavigate();
  const location = useLocation();
  const { login, isAuthenticated } = useAuth();
  const reduced = !!useReducedMotion();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [focus, setFocus] = useState<'email' | 'password' | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [falla, setFalla] = useState<Falla | null>(null);
  const [open, setOpen] = useState(false);
  const [shakes, setShakes] = useState(0);
  /* Set before the request, so the effect below does not navigate the instant the session exists
     and skip the barrier lifting. A visitor who arrives already signed in still goes straight on. */
  const entering = useRef(false);
  const timer = useRef<number>();

  const redirectTarget = (location.state as { from?: string } | null)?.from || '/dashboard';

  useEffect(() => {
    if (isAuthenticated && !entering.current) {
      navigate(redirectTarget);
    }
  }, [isAuthenticated, navigate, redirectTarget]);

  useEffect(() => () => window.clearTimeout(timer.current), []);

  /* A refusal paints the lights amber until the visitor changes what they typed. */
  const edit = (set: (v: string) => void) => (e: React.ChangeEvent<HTMLInputElement>) => {
    set(e.target.value);
    if (falla) setFalla(null);
  };

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    setFalla(null);
    setIsLoading(true);
    entering.current = true;
    const result = await login(email.trim(), password);
    if (!result.ok) {
      entering.current = false;
      setIsLoading(false);
      setFalla(explicar(result.error, 'entrar'));
      setShakes((n) => n + 1);
      return;
    }
    setOpen(true);
    timer.current = window.setTimeout(() => navigate(redirectTarget), reduced ? 0 : PASO_MS);
  };

  const culpa = falla?.culpa;
  const lights = [
    luz({ listo: correoListo(email), malo: culpa === 'correo' || culpa === 'ambos', enFoco: focus === 'email' }),
    luz({ listo: claveLista(password), malo: culpa === 'clave' || culpa === 'ambos', enFoco: focus === 'password' }),
  ];

  return (
    <Puerta
      eyebrow="Entrar"
      title="Seguimos"
      accent="donde quedaste."
      subtitle="Tu racha, tu progreso y lo que toca estudiar hoy te están esperando."
      gateTitle="Dos luces"
      gateAccent="y pasas."
      gateText="Cada dato que llenas prende una luz. Con las dos en verde, la barrera sube. Como en la app, pero hoy sin preguntas."
      lights={open ? ['ok', 'ok'] : lights}
      open={open}
      shakes={shakes}
      footer={
        <p>
          ¿Todavía no tienes cuenta? <Link to="/registro">Créala gratis</Link>
        </p>
      }
    >
      <form onSubmit={handleSubmit} className="auth-form">
        {falla ? (
          <p className="auth-error" role="alert">
            <span>
              {falla.mensaje}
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
          autoComplete="current-password"
          required
          value={password}
          onChange={edit(setPassword)}
          onFocus={() => setFocus('password')}
          onBlur={() => setFocus(null)}
          placeholder="Tu contraseña"
        />

        <button type="submit" disabled={isLoading} className="btn primary auth-go" data-paso={open || undefined}>
          {open ? 'Adelante' : isLoading ? 'Entrando…' : 'Entrar'}
        </button>
      </form>
    </Puerta>
  );
}
