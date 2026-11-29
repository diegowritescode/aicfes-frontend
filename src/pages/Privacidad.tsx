import { Aviso, Boton, EsqueletoLista, Interruptor, Marco, Tarjeta, Texto } from '@/shared/ui';
import { usePerfilDeDuelos } from '@/features/duelos/hooks/useDuelos';

/**
 * Who can find this learner, and what they get to see.
 *
 * Two switches, and keeping them separate is the whole point of the
 * screen. `aliasBuscable` has always meant «I want to be findable».
 * It has never meant «I want strangers reading how I am doing in
 * mathematics», and when the public profile started carrying the
 * level, the streak and the subjects, serving them off that one
 * flag would have changed what every learner who already picked an
 * alias had agreed to. So the progress got its own switch, off by
 * default, and this is where both live side by side — which is also
 * the only way somebody can see that they are two different
 * decisions.
 *
 * The guardian's authorisation is here too rather than in its own
 * flow. It is the gate under both switches: without it neither does
 * anything, and splitting it off would make it feel like a
 * formality instead of the thing that turns the social half of the
 * app on.
 *
 * Ported from `movil/src/app/privacidad.tsx`. The browser found that
 * it had to be: the duels gate links here, and the route did not
 * exist — so a learner who had not authorised had a button that led
 * to «página no encontrada».
 */
export default function Privacidad() {
  const perfilDuelos = usePerfilDeDuelos();
  const perfil = perfilDuelos.perfil;

  /* **Nothing on this screen may be rendered from an absent
     profile.** Every statement here — «nadie te encuentra», «falta
     la autorización de tu acudiente», both switches off — is FALSE
     by default, and a failed request would assert all of them at
     once: a learner whose network dropped would be told their
     account is unauthorised and invisible, and handed a button to
     declare a guardian's permission they already gave.

     So the screen waits, and says so if it cannot load. */
  if (!perfil) {
    return (
      <Marco>
        <div className="flex flex-col gap-5">
          <Texto estilo="titulo-grande">Privacidad</Texto>
          {perfilDuelos.cargando ? (
            <EsqueletoLista filas={3} />
          ) : (
            <Aviso
              mensaje={
                perfilDuelos.fallo?.mensaje ?? 'No pudimos cargar tus ajustes de privacidad.'
              }
              detalle={perfilDuelos.fallo?.detalle}
            />
          )}
        </div>
      </Marco>
    );
  }

  const autorizado = Boolean(perfil.tutorAutorizoEn);

  return (
    <Marco>
      <div className="flex flex-col gap-6">
        <Texto estilo="titulo-grande">Privacidad</Texto>

        {/* The state, in the server's own words. Three things have
            to be true at once for an account to be findable, and a
            learner who has two of them sees nothing explaining the
            third — so this card says which one is missing. */}
        <Tarjeta variante={perfil.visible ? 'acento' : 'plana'} className="flex flex-col gap-1">
          <Texto estilo="cuerpo" className="font-semibold">
            {perfil.visible ? 'Te pueden encontrar' : 'Nadie te encuentra'}
          </Texto>
          <Texto estilo="apoyo">
            {perfil.visible
              ? 'Tus compañeros pueden buscarte por tu nombre y retarte.'
              : !perfil.alias
                ? 'Te falta escoger un nombre en «Mi perfil».'
                : !autorizado
                  ? 'Falta la autorización de tu acudiente, aquí abajo.'
                  : 'Tienes apagado «Que otros me encuentren».'}
          </Texto>
        </Tarjeta>

        {!perfil.alias ? (
          <Boton a="/perfil" ancho={false} variante="contorno">
            Escoger mi nombre
          </Boton>
        ) : null}

        {!autorizado ? (
          <section className="flex max-w-lectura flex-col gap-3">
            <Texto estilo="rotulo" como="h2">
              Autorización del acudiente
            </Texto>
            <Texto estilo="apoyo">
              Para que otros estudiantes te encuentren por tu nombre, la ley colombiana pide la
              autorización de tu papá, mamá o acudiente. Muéstrale esta pantalla antes de
              continuar.
            </Texto>
            <Texto estilo="apoyo">
              Sin esto la app funciona completa: entrenar, simulacros y repasar errores. Lo único
              que no funciona son los duelos.
            </Texto>
            <Boton
              ancho={false}
              cargando={perfilDuelos.guardandoAutorizacion}
              deshabilitado={perfilDuelos.guardandoAutorizacion}
              alTocar={() => void perfilDuelos.declararAutorizacion()}
            >
              Mi acudiente autoriza
            </Boton>
          </section>
        ) : null}

        <section className="flex flex-col gap-4">
          <Texto estilo="rotulo" como="h2">
            Qué comparto
          </Texto>

          <Tarjeta className="flex items-center gap-3">
            <div className="flex flex-1 flex-col gap-0.5">
              <Texto estilo="cuerpo" className="font-semibold">
                Que otros me encuentren
              </Texto>
              <Texto estilo="apoyo">
                Si lo apagas, nadie te encuentra buscando tu nombre. Conservas el nombre, tus
                amigos y tus duelos.
              </Texto>
            </div>
            <Interruptor
              valor={perfil.aliasBuscable}
              /* Not disabled without the guardian's authorisation:
                 the learner may set their preference first and have
                 the conversation at home afterwards. The server is
                 what enforces the gate, and it does so regardless. */
              alCambiar={(v) => void perfilDuelos.cambiarBuscable(v)}
              etiqueta="Que otros me encuentren al buscar mi nombre"
            />
          </Tarjeta>

          <Tarjeta className="flex items-center gap-3">
            <div className="flex flex-1 flex-col gap-0.5">
              <Texto estilo="cuerpo" className="font-semibold">
                Mostrar mi progreso
              </Texto>
              <Texto estilo="apoyo">
                Deja que quien abra tu perfil vea tu nivel, tu racha, tus logros y cómo vas en
                cada materia. Tus amigos lo ven siempre.
              </Texto>
            </div>
            <Interruptor
              /* `?? false`, and the direction matters. The schema
                 defaults this to false precisely so an older
                 server never makes the switch read as «on», and
                 the type is optional on the way in. Showing «on»
                 over an absent value would tell a minor their
                 level and subjects are public when nobody said
                 so — or the reverse. Absent means off. */
              valor={perfil.progresoPublico ?? false}
              alCambiar={(v) => void perfilDuelos.cambiarProgresoPublico(v)}
              etiqueta="Mostrar mi progreso a quien abra mi perfil"
            />
          </Tarjeta>

          {/* Spelled out, because «tus amigos lo ven siempre» above
              is the part people miss, and finding out later that a
              friend could see everything all along is the kind of
              surprise that loses trust. */}
          <Texto estilo="apoyo">
            Nunca mostramos tu correo, tu plan ni a qué hora usas la app.
          </Texto>
        </section>

        {/* The way in to the blocked list, which otherwise has no
            door. Two screens in this port already shipped
            unreachable — `/privacidad` and `/duelos` themselves —
            and both were found by clicking, not by reading. A route
            nothing links to is a route nobody opens. */}
        <section className="flex flex-col gap-3">
          <Texto estilo="rotulo" como="h2">
            Quién no te puede contactar
          </Texto>
          <Texto estilo="apoyo">
            Mientras alguien esté bloqueado, ninguno de los dos encuentra al otro ni puede
            retarlo.
          </Texto>
          <Boton a="/bloqueados" ancho={false} variante="contorno">
            Ver bloqueados
          </Boton>
        </section>
      </div>
    </Marco>
  );
}
