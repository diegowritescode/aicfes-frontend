import { useEffect, useState } from 'react';
import { Avatar, Aviso, Boton, EsqueletoLista, Tarjeta, Texto } from '@/shared/ui';
import { useDescripcion, usePerfilDeDuelos } from '../hooks/useDuelos';
import { RecordatorioDeSeguridad } from './RecordatorioDeSeguridad';

/**
 * Editing what other learners see of you.
 *
 * The alias and the description. They used to live inside the duel
 * settings, filed there because alias search is a duels feature —
 * true of the plumbing, wrong for the person: «what is my name in
 * this app» is not a question anybody goes to a game screen to
 * answer, and Diego could not find his own profile at all.
 *
 * The preview at the top is the point of the screen. Both fields are
 * read by strangers, and a form that shows you a text box but never
 * the result lets somebody write a description they would not have
 * written if they had seen it on a card.
 *
 * Ported from `movil/src/app/perfil-publico.tsx`, with two changes:
 *
 *  - The seeding is an effect rather than a `setState` during render.
 *    The app calls `setAlias` in the render body, which React
 *    tolerates and warns about; there is no reason to carry that
 *    across.
 *  - No `Atrás` button. The browser has one, and a second control
 *    that does something slightly different is worse than none.
 */
export function PerfilPropio() {
  const perfilDuelos = usePerfilDeDuelos();
  const { guardar } = useDescripcion();

  /* Both fields are seeded from the server once and then owned here.
     Binding straight to the query would wipe what is being typed the
     moment anything in the `duelos` tree refetches — and the whole
     tree is invalidated on every block, every accepted friendship and
     every avatar change. */
  const [alias, setAlias] = useState<string | null>(null);
  const [descripcion, setDescripcion] = useState<string | null>(null);
  const [guardadoAlias, setGuardadoAlias] = useState(false);
  const [guardadaDescripcion, setGuardadaDescripcion] = useState(false);

  const actual = perfilDuelos.perfil;

  /* Seeded once, when the profile first arrives. The guards on `null`
     are what make it once: a later refetch must not overwrite a field
     somebody is typing into. */
  useEffect(() => {
    if (!actual) return;
    setAlias((previo) => previo ?? actual.alias ?? '');
    setDescripcion((previo) => previo ?? actual.descripcion ?? '');
  }, [actual]);

  if (perfilDuelos.cargando && !actual) {
    return <EsqueletoLista filas={3} />;
  }

  if (!actual) {
    return (
      <Aviso
        mensaje={perfilDuelos.fallo?.mensaje ?? 'No pudimos cargar tu perfil.'}
        detalle={perfilDuelos.fallo?.detalle}
      />
    );
  }

  const aliasEscrito = (alias ?? '').trim();
  const descripcionEscrita = descripcion ?? '';

  return (
    <div className="flex flex-col gap-6">
      {/* What a stranger sees, rendered from what is in the boxes
          right now rather than from what is saved. Someone typing a
          name watches the avatar change colour under it, which is
          also the only explanation this app ever gives for why the
          colour is what it is.

          One column, not two. A two-column version was written and
          measured: `Marco` caps the reading column at 560px, which
          is the system's measured line length, so the grid resolved
          to 320px and 160px and the safety reminder came out one
          word per line. A screenshot caught it; nothing in the
          source said anything was wrong.

          The cap is right and the grid was wrong. This is a form,
          and 560px is how wide a form should be — the fix is not a
          wider frame. */}
      <Tarjeta className="flex flex-col items-center gap-3 py-5">
        <Avatar
          nombre={aliasEscrito}
          tamano="grande"
          figura={actual.avatar}
          color={actual.avatarColor}
        />
        <Texto estilo="titulo" como="h2">
          {aliasEscrito || 'Sin nombre todavía'}
        </Texto>
        {descripcionEscrita.trim() ? (
          <Texto estilo="apoyo" className="line-clamp-2 text-center">
            {descripcionEscrita}
          </Texto>
        ) : (
          <Texto estilo="apoyo" className="text-center">
            Así te ven los demás
          </Texto>
        )}
        {/* The door to the avatar picker. It belongs under the
            preview and nowhere else: this card is the only place
            in the app that shows the avatar at the size the
            picker previews it. */}
        <Boton a="/avatar" ancho={false} variante="plano">
          Cambiar mi avatar
        </Boton>
      </Tarjeta>

      <div className="flex flex-col gap-6">
        {/* Said once, here, rather than as a line of small print
            under each field. A learner who reads one thing on this
            screen should read this.

            This replaced a shorter card that said «no escribas tu
            nombre completo, tu teléfono, tu dirección ni tu
            colegio». Right instinct and already in the right place —
            but Play's Families policy asks for two things that
            sentence did not have: the «real world risk of online
            interaction» named rather than implied, and a way out when
            something goes wrong. The text lives in
            `seguridad-en-linea.ts` so the wording is under test, and
            that test also pins that this card renders ABOVE the
            fields. */}
        <RecordatorioDeSeguridad />

        <div className="flex flex-col gap-3">
          <label className="flex flex-col gap-2">
            <Texto estilo="rotulo" como="span">
              Mi nombre en la app
            </Texto>
            <input
              type="text"
              value={alias ?? ''}
              onChange={(e) => {
                setAlias(e.target.value);
                setGuardadoAlias(false);
              }}
              placeholder="camilo11"
              autoCapitalize="none"
              autoCorrect="off"
              spellCheck={false}
              maxLength={16}
              className="min-h-boton w-full rounded-medio border-[1.5px] border-borde-control bg-capa px-4 text-[15px] text-texto focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-foco focus-visible:ring-offset-2 focus-visible:ring-offset-fondo"
            />
          </label>

          {perfilDuelos.falloDeAlias ? (
            <Aviso
              mensaje={perfilDuelos.falloDeAlias.mensaje}
              detalle={perfilDuelos.falloDeAlias.detalle}
            />
          ) : null}
          {guardadoAlias ? (
            <Texto estilo="apoyo" className="text-ganado">
              Nombre guardado.
            </Texto>
          ) : null}

          <Boton
            variante="contorno"
            cargando={perfilDuelos.guardandoAlias}
            deshabilitado={
              perfilDuelos.guardandoAlias ||
              aliasEscrito.length === 0 ||
              /* Nothing to save when it has not changed. A button
                 that fires a request to store the same string is how
                 you get «ALIAS_TOMADO» against your own alias. */
              aliasEscrito === (actual.alias ?? '')
            }
            alTocar={() => {
              /* `then(ok, fail)` rather than `.catch(() => null)` and
                 an unconditional flag. The app shipped the second
                 shape on the description field below and said
                 «guardada» over a save that had failed. */
              void perfilDuelos
                .ponerAlias(aliasEscrito)
                .then(() => setGuardadoAlias(true), () => undefined);
            }}
          >
            Guardar nombre
          </Boton>
        </div>

        <div className="flex flex-col gap-3">
          <label className="flex flex-col gap-2">
            <Texto estilo="rotulo" como="span">
              Una línea sobre mí
            </Texto>
            <textarea
              value={descripcion ?? ''}
              onChange={(e) => {
                setDescripcion(e.target.value);
                setGuardadaDescripcion(false);
              }}
              placeholder="Me falta física y me sobra lectura"
              /* The same 120 the column and the request schema use.
                 Free text written by minors and read by minors: the
                 length is part of what keeps it from holding a phone
                 number and a plea. */
              maxLength={120}
              rows={3}
              className="w-full resize-y rounded-medio border-[1.5px] border-borde-control bg-capa px-4 py-3 text-[15px] text-texto focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-foco focus-visible:ring-offset-2 focus-visible:ring-offset-fondo"
            />
          </label>

          <Texto estilo="apoyo">{descripcionEscrita.length} de 120</Texto>

          {guardadaDescripcion ? (
            <Texto estilo="apoyo" className="text-ganado">
              Descripción guardada.
            </Texto>
          ) : null}

          <Boton
            variante="contorno"
            cargando={guardar.isPending}
            deshabilitado={guardar.isPending}
            alTocar={() => {
              void guardar
                .mutateAsync(descripcionEscrita)
                .then(() => setGuardadaDescripcion(true), () => undefined);
            }}
          >
            Guardar descripción
          </Boton>

          {guardar.error ? (
            <Aviso mensaje={(guardar.error as { mensaje?: string }).mensaje ?? 'No se guardó.'} />
          ) : null}
        </div>
      </div>
    </div>
  );
}
