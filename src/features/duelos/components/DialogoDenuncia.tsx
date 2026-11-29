import { useEffect, useId, useRef, useState } from 'react';
import { Aviso, Boton, Texto } from '@/shared/ui';
import { useModeracion } from '../hooks/useDuelos';
import type { MotivoDenuncia } from '../api/esquemas';

/**
 * Reporting someone.
 *
 * Reachable from a duel, which is where the harassment happens. A
 * report button only in a settings screen is a report button nobody
 * finds at the moment they need it.
 *
 * Reporting also blocks, on the server, and the screen says so
 * BEFORE the click rather than after: someone reporting harassment
 * wants it to stop now, and being told «ya no lo volverá a ver» is
 * the part that matters to them.
 *
 * Ported from `movil/src/features/duelos/components/ModalDenuncia.tsx`.
 * The copy and the four reasons are the app's, unchanged — the
 * wording of a moderation flow is not something to improvise a
 * second version of.
 *
 * `<dialog>` and not a div with a high z-index. The browser gives
 * three things for free that a hand-rolled overlay gets wrong, and
 * all three matter more here than anywhere else in the app: focus is
 * trapped inside, Escape closes, and everything behind it is inert —
 * so a learner who is upset cannot tab into the duel list underneath
 * and click «Jugar» against the person they are reporting.
 *
 * The app needed a frame's delay before showing its modal (Android
 * composed an empty window otherwise). The browser has no such
 * problem, so that machinery does not come across.
 */
const MOTIVOS: ReadonlyArray<{ id: MotivoDenuncia; texto: string }> = [
  { id: 'acoso', texto: 'Me está molestando' },
  { id: 'alias_ofensivo', texto: 'Su nombre es ofensivo' },
  { id: 'suplantacion', texto: 'Se hace pasar por otra persona' },
  { id: 'otro', texto: 'Otra cosa' },
];

export function DialogoDenuncia({
  jugadorId,
  alias,
  onCerrar,
}: {
  jugadorId: string;
  alias: string;
  onCerrar: () => void;
}) {
  const { denunciar, denunciando } = useModeracion();
  const [motivo, setMotivo] = useState<MotivoDenuncia | null>(null);
  const [detalle, setDetalle] = useState('');
  const [enviada, setEnviada] = useState(false);
  const [fallo, setFallo] = useState<string | null>(null);
  const dialogo = useRef<HTMLDialogElement>(null);
  const grupo = useId();

  /* `showModal()` rather than the `open` attribute. Only the method
     call makes the rest of the page inert and traps focus; `open`
     renders the same box with none of that, which is the difference
     between a dialog and a div that looks like one. */
  useEffect(() => {
    const el = dialogo.current;
    if (!el || el.open) return;
    el.showModal();
  }, []);

  const cerrar = () => {
    setMotivo(null);
    setDetalle('');
    setEnviada(false);
    setFallo(null);
    dialogo.current?.close();
    onCerrar();
  };

  return (
    <dialog
      ref={dialogo}
      /* Escape fires `cancel` before `close`; routing it through the
         same function keeps the parent's state in step. Without this
         the dialog disappears and the parent still thinks it is
         open, so it never reopens. */
      onCancel={(e) => {
        e.preventDefault();
        cerrar();
      }}
      aria-labelledby={`${grupo}-titulo`}
      className="w-[min(92vw,520px)] rounded-tarjeta bg-capa p-0 text-texto backdrop:bg-texto/40"
    >
      <div className="flex max-h-[80vh] flex-col gap-5 overflow-y-auto p-5 md:p-6">
        {enviada ? (
          <>
            <Texto estilo="titulo" como="h2" id={`${grupo}-titulo`}>
              Denuncia enviada
            </Texto>
            <Texto estilo="cuerpo">
              Bloqueamos a {alias}: no lo vuelve a ver ni puede retarlo. Una persona de nuestro
              equipo va a revisar lo que nos contaste.
            </Texto>
            <Boton alTocar={cerrar}>Listo</Boton>
          </>
        ) : (
          <>
            <Texto estilo="titulo" como="h2" id={`${grupo}-titulo`}>
              Denunciar a {alias}
            </Texto>
            <Texto estilo="cuerpo">
              Al denunciar lo bloqueamos de inmediato. No tienes que esperar a que alguien revise.
            </Texto>

            {/* Real radios in a real fieldset. The app draws its own
                because React Native has no radio; here the browser's
                gives arrow-key navigation and one tab stop for the
                whole group, which is what a radio group is. The
                input itself is hidden from sight but not from the
                accessibility tree, so the label is the target. */}
            <fieldset className="flex flex-col gap-2 border-0 p-0">
              <legend className="sr-only">¿Por qué lo denuncias?</legend>
              {MOTIVOS.map((m) => (
                <label
                  key={m.id}
                  className={`flex min-h-control cursor-pointer items-center rounded-medio border-[1.5px] px-4 py-2 focus-within:outline-none focus-within:ring-2 focus-within:ring-foco focus-within:ring-offset-2 focus-within:ring-offset-capa ${
                    motivo === m.id
                      ? 'border-acento bg-acento-suave'
                      : 'border-borde-control bg-capa'
                  }`}
                >
                  <input
                    type="radio"
                    name={`${grupo}-motivo`}
                    value={m.id}
                    checked={motivo === m.id}
                    onChange={() => setMotivo(m.id)}
                    className="sr-only"
                  />
                  <Texto estilo="opcion" como="span">
                    {m.texto}
                  </Texto>
                </label>
              ))}
            </fieldset>

            <label className="flex flex-col gap-2">
              <Texto estilo="rotulo" como="span">
                ¿Qué pasó? (opcional)
              </Texto>
              <textarea
                value={detalle}
                onChange={(e) => setDetalle(e.target.value)}
                maxLength={1000}
                rows={4}
                className="w-full resize-y rounded-medio border-[1.5px] border-borde-control bg-capa px-4 py-3 text-[15px] text-texto focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-foco focus-visible:ring-offset-2 focus-visible:ring-offset-capa"
              />
            </label>

            {fallo ? <Aviso mensaje={fallo} /> : null}

            <Boton
              cargando={denunciando}
              deshabilitado={denunciando || motivo === null}
              alTocar={() => {
                if (!motivo) return;
                setFallo(null);
                void denunciar({
                  denunciadoId: jugadorId,
                  motivo,
                  detalle: detalle.trim() || undefined,
                }).then(
                  () => setEnviada(true),
                  (e: { mensaje?: string }) =>
                    setFallo(e?.mensaje ?? 'No pudimos enviar la denuncia.'),
                );
              }}
            >
              Denunciar y bloquear
            </Boton>

            <Boton variante="contorno" alTocar={cerrar}>
              Cancelar
            </Boton>
          </>
        )}
      </div>
    </dialog>
  );
}
