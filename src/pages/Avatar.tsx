import { useId, useState } from 'react';
import {
  Avatar as Pieza,
  Aviso,
  Boton,
  EsqueletoLista,
  FIGURAS,
  Marco,
  NOMBRE_DE_FIGURA,
  ORDEN_DE_FIGURAS,
  Tarjeta,
  Texto,
  colorAvatar,
  type Figura,
} from '@/shared/ui';
import { usePerfilDeDuelos } from '@/features/duelos/hooks/useDuelos';
import {
  escoger,
  hayCambio,
  loGuardado,
} from '@/features/duelos/model/eleccion-de-avatar';

/**
 * Picking a figure and a colour.
 *
 * The one thing on a learner's profile that is theirs to decide and
 * says nothing about them. The alias is searchable, the description
 * is read by strangers and the level is a measurement — this is the
 * field where a 16-year-old gets to just like foxes.
 *
 * Drawn figures rather than a photograph, and that is a product
 * decision and not a shortcut. A photo of a minor, visible to a
 * stranger who found them by alias, needs storage, cropping, EXIF
 * stripping so the file does not carry where they live, and a human
 * reading every upload before it publishes. The 24 figures give the
 * same «this profile is mine» and there is nothing to review,
 * because every possible avatar already shipped inside the bundle.
 *
 * Preview at the top, grid below, one save. The preview is what
 * makes the grid honest: eight colours times 24 figures is 192
 * avatars, and a learner cannot hold what «rana on amber» looks
 * like in their head.
 *
 * Ported from `movil/src/app/avatar.tsx`, with two things the
 * browser does better than React Native:
 *
 *  - The colours and the figures are **radio groups**, so arrow keys
 *    move within a group and Tab leaves it. The app draws 33
 *    separate buttons because RN has no radio, which means 33 tab
 *    stops for somebody on a keyboard.
 *  - The swatches are Tailwind classes rather than inline `style`.
 *    `colorAvatar` now has classes here (`bg-avatar-0`…), added for
 *    `Avatar` itself, and an inline colour beats a compiled class —
 *    the failure that once shipped a button with no fill at all.
 */

/** One class per swatch, written out. See `Avatar.tsx` for why. */
const FONDO = [
  'bg-avatar-0',
  'bg-avatar-1',
  'bg-avatar-2',
  'bg-avatar-3',
  'bg-avatar-4',
  'bg-avatar-5',
  'bg-avatar-6',
  'bg-avatar-7',
] as const;

export default function Avatar() {
  const perfilDuelos = usePerfilDeDuelos();
  const grupo = useId();

  /* Null until the learner picks something, and then it owns the
     screen. Seeding from `perfil` on every render would fight them:
     each click sets state, the profile re-renders, and the seed
     would put it back. */
  const [eleccion, setEleccion] = useState<{
    figura: Figura | null;
    color: number | null;
  } | null>(null);
  const [guardado, setGuardado] = useState(false);

  const perfil = perfilDuelos.perfil;

  /* The whole screen waits on the profile. Rendering the grid with
     no profile would draw every figure as unselected — a confident
     claim that this learner picked nothing, made over a request
     that may simply have failed. `cargando` is false after a
     failure too, so the profile existing is the only evidence worth
     checking. */
  if (!perfil) {
    return (
      <Marco>
        <div className="flex flex-col gap-4">
          <Texto estilo="titulo-grande">Mi avatar</Texto>
          {perfilDuelos.fallo ? (
            <Aviso
              mensaje="No pudimos cargar tu perfil."
              detalle="Revisa tu conexión y vuelve a entrar a esta pantalla."
            />
          ) : (
            <EsqueletoLista filas={3} />
          )}
        </div>
      </Marco>
    );
  }

  /* The three rules that decide what is on screen live in
     `model/eleccion-de-avatar.ts`, which a test runs: picking a
     colour must not clear the figure, `null` is a real value, and
     an unknown slug falls back to initials. Each of those fails
     silently — it renders an avatar, just not the one the learner
     chose. */
  const guardado_ = loGuardado(perfil);
  const actual = eleccion ?? guardado_;
  const alias = perfil.alias ?? '';
  const cambio = hayCambio(actual, guardado_);

  function elegir(siguiente: { figura?: Figura | null; color?: number | null }) {
    setGuardado(false);
    setEleccion(escoger(actual, siguiente));
  }

  function guardar() {
    /* `.then(ok, fail)` and not `.catch(() => null)` followed by an
       unconditional flag: a rejected save followed by «Guardado» is
       a lie the learner acts on, and this project has shipped it
       once already. */
    void perfilDuelos.ponerAvatar({ avatar: actual.figura, color: actual.color }).then(
      () => {
        setGuardado(true);
        /* Clears the local pick so the screen renders from the
           server's answer from here on. Without this, a later
           failed save would still show the figure they clicked. */
        setEleccion(null);
      },
      () => undefined,
    );
  }

  return (
    <Marco>
      <div className="flex flex-col gap-5">
        <Texto estilo="titulo-grande">Mi avatar</Texto>

        {/* The preview. Large, because this is the size it will be
            on the profile it is for. */}
        <Tarjeta className="flex flex-col items-center gap-3 py-6">
          <Pieza nombre={alias} tamano="grande" figura={actual.figura} color={actual.color} />
          <Texto estilo="apoyo" className="text-center">
            {actual.figura ? NOMBRE_DE_FIGURA[actual.figura] : 'Tus iniciales, como hasta ahora'}
          </Texto>
        </Tarjeta>

        {perfilDuelos.falloDeAvatar ? (
          <Aviso
            mensaje={perfilDuelos.falloDeAvatar.mensaje}
            detalle="Tu avatar sigue como estaba."
          />
        ) : null}

        {guardado ? (
          <Texto estilo="apoyo" className="text-ganado">
            Avatar guardado.
          </Texto>
        ) : null}

        {/* Colour first: it changes every figure below it, so
            picking a figure and then a colour means looking at the
            grid twice. */}
        <fieldset className="flex flex-col gap-2 border-0 p-0">
          <legend className="float-left w-full">
            <Texto estilo="rotulo" como="span">
              Color
            </Texto>
          </legend>
          <div className="flex flex-wrap gap-2">
            {colorAvatar.map((hex, i) => (
              <Opcion
                key={hex}
                grupo={`${grupo}-color`}
                etiqueta={`Color ${i + 1} de ${colorAvatar.length}`}
                elegida={actual.color === i}
                alElegir={() => elegir({ color: i })}
                compacta
              >
                <span className={`h-9 w-9 rounded-chico ${FONDO[i]}`} />
              </Opcion>
            ))}

            {/* Back to the colour derived from the alias. Its own
                option rather than a modifier on a swatch: «the one
                the app picked for me» is a choice a learner makes. */}
            <Opcion
              grupo={`${grupo}-color`}
              etiqueta="El color de siempre"
              elegida={actual.color === null}
              alElegir={() => elegir({ color: null })}
              compacta
            >
              {/* Square like every other swatch. A pill among
                  eight squares reads as a different kind of
                  control, and this one is the same kind of
                  choice. */}
              <span className="flex h-9 w-9 items-center justify-center rounded-chico bg-capa-alta text-[10px] font-bold uppercase tracking-[0.06em] text-texto-apagado">
                Auto
              </span>
            </Opcion>
          </div>
        </fieldset>

        <fieldset className="flex flex-col gap-2 border-0 p-0">
          <legend className="float-left w-full">
            <Texto estilo="rotulo" como="span">
              Figura
            </Texto>
          </legend>
          {/* A grid rather than wrapped flex. The app wraps because
              it has one width to serve; here the tiles would stretch
              to fill a 1100px row and a 24-figure picker would read
              as a toolbar. */}
          {/* Six columns at most, not eight. Measured in a
              browser: at eight the tile is 58px and a figure drawn
              on a 24-unit grid at stroke 1.8 comes out as a smudge
              — the fox, the cat and the dog were not tellable
              apart. The picker only works if the shapes are
              recognisable, which is the whole reason there are 24
              of them. */}
          <div className="grid grid-cols-4 gap-2 sm:grid-cols-5 lg:grid-cols-6">
            {/* Initials, as one option among the figures rather than
                a separate control. Going back to them is the same
                kind of choice as picking the owl. */}
            <Opcion
              grupo={`${grupo}-figura`}
              etiqueta="Mis iniciales"
              elegida={actual.figura === null}
              alElegir={() => elegir({ figura: null })}
            >
              <Pieza nombre={alias} tamano="chico" color={actual.color} />
            </Opcion>

            {ORDEN_DE_FIGURAS.map((slug) => (
              <Opcion
                key={slug}
                grupo={`${grupo}-figura`}
                etiqueta={NOMBRE_DE_FIGURA[slug]}
                elegida={actual.figura === slug}
                alElegir={() => elegir({ figura: slug })}
              >
                {/* The figure in the app's own ink, not white on the
                    chosen colour: the grid is a list of shapes to
                    recognise, and 24 coloured tiles compete with the
                    preview for which one is the avatar. */}
                <svg
                  width={40}
                  height={40}
                  viewBox="0 0 24 24"
                  fill="none"
                  aria-hidden="true"
                  className={actual.figura === slug ? 'stroke-acento-texto' : 'stroke-texto-apagado'}
                >
                  <path
                    d={FIGURAS[slug]}
                    strokeWidth={1.7}
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              </Opcion>
            ))}
          </div>
        </fieldset>

        <div>
          <Boton
            ancho={false}
            cargando={perfilDuelos.guardandoAvatar}
            /* Disabled when nothing changed, so «Guardar» never
               sends a request that does nothing and reports
               success. */
            deshabilitado={!cambio || perfilDuelos.guardandoAvatar}
            alTocar={guardar}
          >
            Guardar avatar
          </Boton>
        </div>
      </div>
    </Marco>
  );
}

/**
 * One tile in a picker, as a real radio.
 *
 * The input is hidden from sight but not from the accessibility
 * tree, so the label is both the target and the name. That buys
 * what 33 buttons cannot: arrow keys move within the group, Tab
 * leaves it, and a screen reader says «3 de 25».
 */
function Opcion({
  grupo,
  etiqueta,
  elegida,
  alElegir,
  compacta = false,
  children,
}: {
  grupo: string;
  etiqueta: string;
  elegida: boolean;
  alElegir: () => void;
  /** A swatch sizes itself; a figure tile is a fixed box. */
  compacta?: boolean;
  children: React.ReactNode;
}) {
  return (
    <label
      className={`flex min-h-control cursor-pointer items-center justify-center rounded-medio transition-colors focus-within:outline-none focus-within:ring-2 focus-within:ring-foco focus-within:ring-offset-2 focus-within:ring-offset-fondo ${
        compacta ? 'min-w-control p-1' : 'h-[58px] bg-capa'
      } ${
        compacta
          ? elegida
            ? 'ring-2 ring-texto'
            : ''
          : elegida
            ? 'border-2 border-acento-texto'
            : 'border border-linea'
      }`}
    >
      <input
        type="radio"
        name={grupo}
        checked={elegida}
        onChange={alElegir}
        aria-label={etiqueta}
        className="sr-only"
      />
      {children}
    </label>
  );
}
