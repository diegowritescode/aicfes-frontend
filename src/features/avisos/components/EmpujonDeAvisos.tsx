import { Link } from 'react-router-dom';
import { Texto } from '@/shared/ui';
import { useAvisos } from '../hooks/useAvisos';

/**
 * A line that points at the switches, from where a notification
 * would have been useful.
 *
 * It does NOT ask for permission. That happens in one place — the
 * switch in Ajustes — and the reason is the whole design: the
 * browser allows one prompt ever, so it has to be spent at the
 * moment somebody is deciding, not at the moment somebody is
 * reading.
 *
 * There was a tempting third option, and Diego's objection killed
 * it: ask right after a duel, with the reason on screen. It reads
 * well until you count the notifications. Four kinds are sent —
 * duels, friendships, the reminder, and whatever comes next — and
 * asking «¿te avisamos cuando respondan?» to then also send study
 * nudges is asking for one thing and using it for four. That is
 * exactly the move that earns a «Bloquear».
 *
 * So this is a signpost and nothing more. It appears only where a
 * notification has an obvious use, and only while there is
 * something to turn on.
 */
export function EmpujonDeAvisos({
  tipo,
  texto,
}: {
  /** Which switch this points at, so it hides once that one is on. */
  tipo: 'duelos' | 'amigos';
  texto: string;
}) {
  const { estado, preferencia, cargando } = useAvisos();

  /* Silent in every case where the line would be useless or a lie:
     while loading (it would flash), when the browser cannot do it,
     when the server is not set up, when the learner already blocked
     notifications — there is nothing to turn on then, and sending
     them to Ajustes to find out is a wasted trip — and when this
     particular switch is already on. */
  if (cargando) return null;
  if (estado === null) return null;
  if (estado === 'sin-soporte' || estado === 'sin-servidor' || estado === 'bloqueado') return null;
  if (preferencia?.[tipo]) return null;

  return (
    <Texto estilo="apoyo">
      {texto}{' '}
      <Link
        to="/ajustes"
        className="inline-flex min-h-control items-center px-1 font-semibold text-acento-texto hover:underline"
      >
        Prender los avisos
      </Link>
    </Texto>
  );
}
