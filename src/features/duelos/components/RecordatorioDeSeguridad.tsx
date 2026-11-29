import { Tarjeta, Texto } from '@/shared/ui';
import { SEGURIDAD_AL_ESCRIBIR } from '../model/seguridad-en-linea';

/**
 * The online-safety reminder, above any field strangers read.
 *
 * Required by Play's Families policy for an app whose audience
 * includes minors and which lets them exchange freeform information:
 * «must provide an in-app reminder to be safe online and to be aware
 * of the real world risk of online interaction before allowing child
 * users to exchange freeform media or information.»
 *
 * The policy binds the APK, not the website. It renders here anyway:
 * the same accounts and the same minors are on both, and a learner
 * who writes their Instagram handle into the browser form has been
 * reached by exactly the risk the policy describes. Shipping the
 * warning on one surface and not the other would be a compliance
 * argument, not a safety one.
 *
 * Deliberately NOT a modal, and the reasons are worth keeping:
 *
 * - Google asks for a reminder, not for consent. Consent is the
 *   guardian authorisation that already gates the whole social half.
 *   A dialog with an «Entiendo» button would imply the learner
 *   accepted a condition, which is a different and heavier claim.
 * - A note that stays is better than a modal that fires once. It is
 *   still there on the twentieth edit, which is when somebody finally
 *   types their Instagram handle.
 * - It is one more click in front of a text box the learner already
 *   decided to fill, and a reminder people learn to dismiss without
 *   reading has stopped being a reminder.
 *
 * `variante="plana"` rather than `acento`: the accent panel is for
 * one thing per screen and the preview card above already owns it.
 * Shouting here would not make it more read — the heading does that.
 */

/** 24px glyph at stroke 1.9, matching the rest of the system. */
const ESCUDO = 'M12 3l8 3v6c0 4.5-3.2 7.9-8 9-4.8-1.1-8-4.5-8-9V6Z';

export function RecordatorioDeSeguridad() {
  const texto = SEGURIDAD_AL_ESCRIBIR;

  return (
    <Tarjeta
      variante="plana"
      className="gap-3"
      /* Read as one block rather than six fragments. Without this a
         screen reader announces the heading, then four bullets and a
         closing line as unrelated items, and the warning arrives as
         debris.
         `role="note"` where the app uses `accessibilityRole="summary"`:
         the ARIA role for an aside the reader should take in as a
         whole, and the nearest honest equivalent on the web. */
      role="note"
      aria-label={`${texto.titulo}. ${texto.riesgo} Nunca escribas: ${texto.nunca.join(
        ' ',
      )} ${texto.salida}`}
    >
      {/* The shield sits beside the heading only. An earlier version
          put the whole block in the flex row, which indented the
          risk sentence under the icon and left it hanging in from
          the title above it — visible in a screenshot and in
          nothing else. */}
      <div className="flex items-center gap-2.5">
        <svg
          width={20}
          height={20}
          viewBox="0 0 24 24"
          fill="none"
          className="shrink-0 stroke-alerta"
          /* Decorative: everything it means is in the heading beside
             it, and the card already carries one label. */
          aria-hidden="true"
        >
          <path
            d={ESCUDO}
            strokeWidth={1.9}
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>

        <Texto estilo="cuerpo" className="font-semibold">
          {texto.titulo}
        </Texto>
      </div>

      <Texto estilo="apoyo">{texto.riesgo}</Texto>

      <div className="flex flex-col gap-1.5">
        <Texto estilo="rotulo">Nunca escribas aquí</Texto>
        {/* A real list, which the app cannot have: a screen reader
            announces «lista de 4 elementos» and a keyboard user can
            step through them. The bullets are the browser's. */}
        <ul className="ml-4 flex list-disc flex-col gap-1">
          {texto.nunca.map((cosa) => (
            <li key={cosa}>
              <Texto estilo="apoyo">{cosa}</Texto>
            </li>
          ))}
        </ul>
      </div>

      <Texto estilo="apoyo">{texto.salida}</Texto>
    </Tarjeta>
  );
}
