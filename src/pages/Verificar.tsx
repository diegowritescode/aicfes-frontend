import { useEffect, useRef, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { useReducedMotion } from 'framer-motion';
import { useAuth } from '@/context/AuthContext';
import { PASO_MS, Puerta } from './auth/Puerta';

/**
 * Where the email verification link lands: `/verificar?token=…`.
 *
 * It reads the token once, confirms the account against the backend, and on
 * success signs the learner in and moves on to the dashboard — the barrier
 * lifting is the same mechanic every other auth screen uses. A missing,
 * used or expired token shows a plain explanation and a way back to
 * register, since the link cannot be retried.
 */
type Estado = 'verificando' | 'ok' | 'error';

export default function Verificar() {
  const [params] = useSearchParams();
  const navigate = useNavigate();
  const { verificar } = useAuth();
  const reduced = !!useReducedMotion();
  const [estado, setEstado] = useState<Estado>('verificando');
  const [mensaje, setMensaje] = useState<string | null>(null);
  /* Guards against the effect running twice (React 18 StrictMode) and
     burning the one-time token on the first, invisible mount. */
  const corrio = useRef(false);
  const timer = useRef<number>();

  const token = params.get('token');

  useEffect(() => {
    if (corrio.current) return;
    corrio.current = true;

    if (!token) {
      setEstado('error');
      setMensaje('El enlace está incompleto. Pide uno nuevo desde la pantalla de entrar.');
      return;
    }

    void (async () => {
      const result = await verificar(token);
      if (!result.ok) {
        setEstado('error');
        setMensaje(result.error?.message || 'Este enlace no es válido o ya venció.');
        return;
      }
      setEstado('ok');
      timer.current = window.setTimeout(() => navigate('/dashboard'), reduced ? 0 : PASO_MS);
    })();
  }, [token, verificar, navigate, reduced]);

  useEffect(() => () => window.clearTimeout(timer.current), []);

  return (
    <Puerta
      eyebrow="Confirmar correo"
      title={estado === 'error' ? 'Ese enlace' : 'Un momento,'}
      accent={estado === 'error' ? 'ya no sirve.' : 'ya casi.'}
      subtitle={
        estado === 'ok'
          ? 'Correo confirmado. Entrando…'
          : estado === 'error'
            ? 'No pudimos confirmar tu cuenta con este enlace.'
            : 'Estamos confirmando que este correo es tuyo.'
      }
      gateTitle="La barrera"
      gateAccent={estado === 'ok' ? 'sube.' : 'espera.'}
      gateText="Confirmar el correo es el último paso del peaje. Hecho eso, la barrera sube y entras."
      lights={estado === 'ok' ? ['ok', 'ok', 'ok'] : estado === 'error' ? ['wrong', 'wrong', 'wrong'] : ['next', 'next', 'next']}
      open={estado === 'ok'}
      shakes={estado === 'error' ? 1 : 0}
      footer={
        <p>
          ¿Problemas? <Link to="/login">Entra e inténtalo de nuevo</Link>
        </p>
      }
    >
      <div className="auth-form" role="status" aria-live="polite">
        {estado === 'verificando' ? (
          <p className="auth-confirm-text">Confirmando tu correo…</p>
        ) : estado === 'ok' ? (
          <p className="auth-confirm-text">¡Listo! Tu correo quedó confirmado.</p>
        ) : (
          <>
            <p className="auth-error" role="alert">
              <span>{mensaje}</span>
            </p>
            <Link to="/login" className="btn primary auth-go">
              Ir a entrar
            </Link>
          </>
        )}
      </div>
    </Puerta>
  );
}
